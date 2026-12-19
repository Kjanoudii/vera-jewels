import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin, requireStaff } from "@/lib/auth";
import { sendOrderConfirmationEmail } from "@/lib/email";
import { stageGiftCards, sendStagedGiftCards } from "@/lib/giftCard";
import { logActivity } from "@/lib/activityLog";

export async function GET() {
  const { error } = await requireStaff();
  if (error) return error;

  const orders = await prisma.order.findMany({
    include: { items: true, user: { select: { email: true, phone: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(orders);
}

export async function POST(request) {
  const { error, user } = await requireStaff();
  if (error) return error;

  const body = await request.json();
  const {
    customerName,
    customerPhone,
    customerEmail,
    notes,
    paymentMethod,
    items,
    deliveryAddress,
    orderDiscount,
    voucherCode,
    voucherDiscount,
    source = "pos",
    orderDate,
    downPaymentAmount,
    referencePhoto,
    goldColor,
    disclaimer,
    status = "processing",
  } = body;

  if (!customerName || !items?.length) {
    return NextResponse.json({ error: "Customer name and items are required" }, { status: 400 });
  }
  if (customerPhone && !customerPhone.startsWith("+")) {
    return NextResponse.json({ error: "Phone number must include country code (e.g. +965 9999 9999)" }, { status: 400 });
  }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  let total = subtotal;
  if (orderDiscount?.type === "percentage") {
    total = subtotal * (1 - (orderDiscount.value || 0) / 100);
  } else if (orderDiscount?.type === "fixed") {
    total = Math.max(0, subtotal - (orderDiscount.value || 0));
  }
  if (voucherCode && voucherDiscount) {
    total = Math.max(0, total - voucherDiscount);
  }

  const lastOrder = await prisma.order.findFirst({
    where: { orderNumber: { startsWith: "ORD-" } },
    orderBy: { id: "desc" },
    select: { orderNumber: true },
  });
  const lastOrderNum = lastOrder ? parseInt(lastOrder.orderNumber.slice(4)) : 0;
  const orderNumber = `ORD-${String(lastOrderNum + 1).padStart(5, "0")}`;

  const lastOrderWithInvoice = await prisma.order.findFirst({
    where: { invoiceNumber: { startsWith: "INV-" } },
    orderBy: { id: "desc" },
    select: { invoiceNumber: true },
  });
  const lastInvoiceNum = lastOrderWithInvoice ? parseInt(lastOrderWithInvoice.invoiceNumber.slice(4)) : 0;
  const invoiceNumber = `INV-${String(lastInvoiceNum + 1).padStart(5, "0")}`;

  const itemsWithProduct = items.filter((i) => Number.isInteger(i.productId));

  const productIds = itemsWithProduct.map((i) => i.productId);
  const products = productIds.length
    ? await prisma.product.findMany({ where: { id: { in: productIds } }, select: { id: true, weight: true, images: true, shortDescription: true, description: true } })
    : [];
  const weightMap = Object.fromEntries(products.map((p) => [p.id, p.weight]));
  const imageMap = Object.fromEntries(products.map((p) => [p.id, p.images[0] ?? null]));
  const stripHtml = (s) => (s || "").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim();
  const descMap = Object.fromEntries(products.map((p) => [p.id, stripHtml(p.shortDescription) || p.description || ""]));

  let linkedUser = null;

  if (customerEmail) {
    linkedUser = await prisma.user.findUnique({ where: { email: customerEmail }, select: { id: true } });
  }
  const normalizedPhone = customerPhone ? customerPhone.replace(/\s/g, "") : null;
  const spacedPhone = normalizedPhone ? normalizedPhone.replace(/^(\+\d{3})(\d)/, "$1 $2") : null;

  if (!linkedUser && normalizedPhone) {
    const localPhone = normalizedPhone.replace(/^\+\d{1,4}/, "");
    linkedUser = await prisma.user.findFirst({
      where: { phone: { in: [normalizedPhone, spacedPhone, localPhone].filter(Boolean) } },
      select: { id: true },
    });
  }

  if (!linkedUser && customerName && (customerEmail || normalizedPhone)) {
    const isKuwait = !deliveryAddress?.country || deliveryAddress.country === "KW";
    try {
      linkedUser = await prisma.user.create({
        data: {
          name: customerName,
          email: customerEmail || `${(normalizedPhone || Date.now())}@vera.local`,
          phone: spacedPhone || normalizedPhone || null,
          country: deliveryAddress?.country || null,
          ...(isKuwait ? {
            governorate: deliveryAddress?.governorate || null,
            area: deliveryAddress?.area || null,
            block: deliveryAddress?.block || null,
            street: deliveryAddress?.street || null,
            house: deliveryAddress?.house || null,
            floor: deliveryAddress?.floor || null,
            apartment: deliveryAddress?.apartment || null,
          } : {
            addressDetails: deliveryAddress ? JSON.stringify(deliveryAddress) : null,
          }),
        },
        select: { id: true },
      });
    } catch (err) {
      console.error("Failed to create customer for order:", err?.message);
    }
  }

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        orderNumber,
        invoiceNumber,
        customerName,
        customerPhone: customerPhone || null,
        customerEmail: customerEmail || null,
        notes: notes || null,
        total,
        voucherCode: voucherCode || null,
        voucherDiscount: voucherDiscount || null,
        source,
        paymentMethod: paymentMethod || null,
        deliveryAddress: deliveryAddress || null,
        status,
        userId: linkedUser?.id ?? null,
        downPaymentAmount: downPaymentAmount ?? null,
        referencePhoto: referencePhoto ?? null,
        goldColor: goldColor ?? null,
        disclaimer: disclaimer ?? null,
        ...(orderDate && { createdAt: new Date(orderDate) }),
        items: {
          create: items.map((i) => ({
            productId: Number.isInteger(i.productId) ? i.productId : null,
            productName: i.productName,
            description: (() => {
              if (i.productDescription?.trim()) return i.productDescription.trim();
              const vLine = Object.entries(i.selectedVariants || {}).map(([, v]) => v).filter(Boolean).join(" · ");
              const aLine = Object.entries(i.selectedAddons || {}).filter(([, v]) => v).map(([, v]) => v).join(" · ");
              return [vLine, aLine].filter(Boolean).join(" · ") || null;
            })(),
            price: i.price,
            cost: i.cost ?? null,
            quantity: i.quantity,
            weight: i.productId ? (weightMap[i.productId] ?? null) : (i.weight ?? null),
            carats: i.carats ?? null,
            goldColor: i.goldColor ?? null,
            addons: i.addons ?? null,
            imageUrl: i.imageUrl ?? null,
          })),
        },
      },
      include: { items: true },
    });

    for (const item of itemsWithProduct) {
      await tx.$executeRaw`
        UPDATE "Product"
        SET stock = GREATEST(0, stock - ${item.quantity})
        WHERE id = ${item.productId}
      `;
    }

    return created;
  });

  if (voucherCode) {
    await prisma.voucher.update({
      where: { code: voucherCode },
      data: { usedAt: new Date(), usedByEmail: customerEmail || null, orderId: order.id },
    }).catch(() => {});
  }

  if (customerEmail) {
    const isAdminCreated = source === "pos" || source === "custom";
    if (!isAdminCreated) {
      const emailOrder = {
        ...order,
        customerEmail,
        user: { civilId: deliveryAddress?.civilId ?? "" },
      };
      const enrichedItems = order.items.map((i) => ({
        ...i,
        weight: i.weight ?? (i.productId ? (weightMap[i.productId] ?? null) : null),
        image: i.productId ? (imageMap[i.productId] ?? null) : null,
        description: i.description ?? "",
      }));
      sendOrderConfirmationEmail(emailOrder, enrichedItems).catch((err) =>
        console.error("Order confirmation email failed:", err)
      );
    }
    await stageGiftCards(order.id, order.items.map((i) => ({ ...i, selectedAddons: i.addons })), order.customerName).catch((err) => console.error("Gift card staging failed:", err));
    await sendStagedGiftCards(order.id).catch((err) => console.error("Gift card send failed:", err));
  }

  await logActivity({
    action: "order.created",
    entityType: "order",
    entityId: order.id,
    entityLabel: order.orderNumber,
    userId: user?.id ?? null,
    meta: { source, customerName },
  });

  return NextResponse.json(order, { status: 201 });
}
