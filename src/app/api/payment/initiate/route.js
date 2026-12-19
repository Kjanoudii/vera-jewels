import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";
import prisma from "@/lib/db";
import { createCharge } from "@/lib/upayments";
import { stageGiftCards } from "@/lib/giftCard";
import { sendVerificationEmail } from "@/lib/email";

export async function POST(request) {
  return _handlePost(request);
}

async function _handlePost(request) {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token)
    return NextResponse.json(
      { error: "Please sign in to place an order" },
      { status: 401 },
    );

  let userId;
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    if (payload.role !== "customer") {
      return NextResponse.json({ error: "Staff accounts cannot place orders" }, { status: 403 });
    }
    userId = payload.id;
  } catch {
    return NextResponse.json({ error: "Invalid session" }, { status: 401 });
  }

  const body = await request.json();
  const { items, deliveryAddress, phone, notes, giftMessage, voucherCode, voucherDiscount } = body;

  if (!items?.length)
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  const isKuwait = deliveryAddress?.country === "Kuwait" || !deliveryAddress?.country;
  if (isKuwait && !deliveryAddress?.governorate)
    return NextResponse.json({ error: "Delivery address is required" }, { status: 400 });
  if (!isKuwait && !deliveryAddress?.addressLine)
    return NextResponse.json({ error: "Delivery address is required" }, { status: 400 });
  if (!phone)
    return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
  if (!phone.startsWith("+"))
    return NextResponse.json({ error: "Phone number must include country code (e.g. +965 9999 9999)" }, { status: 400 });

  const customerMobile = phone;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true },
  });
  if (!user)
    return NextResponse.json({ error: "User not found" }, { status: 404 });

  const rows = await prisma.$queryRaw`SELECT verified FROM "User" WHERE id = ${userId}`;
  const verified = rows[0]?.verified ?? false;
  if (!verified) {
    if (user.email && !user.email.endsWith("@vera.local")) {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      const verifyToken = await new SignJWT({ id: userId, purpose: "email-verification" })
        .setProtectedHeader({ alg: "HS256" })
        .setExpirationTime("24h")
        .sign(secret);
      sendVerificationEmail({ name: user.name, email: user.email, token: verifyToken }).catch(() => {});
    }
    return NextResponse.json({ error: "Please verify your email address before placing an order. We've sent a verification link to your inbox." }, { status: 403 });
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      phone: phone || null,
      ...(isKuwait && {
        governorate: deliveryAddress.governorate || null,
        area: deliveryAddress.area || null,
        block: deliveryAddress.block || null,
        street: deliveryAddress.street || null,
        house: deliveryAddress.house || null,
        floor: deliveryAddress.floor || null,
        apartment: deliveryAddress.apartment || null,
      }),
    },
  });

  const subtotal = items.reduce((sum, i) => sum + parseFloat(i.price) * parseInt(i.quantity), 0);
  const total = voucherCode && voucherDiscount ? Math.max(0, subtotal - voucherDiscount) : subtotal;

  const lastOrder = await prisma.order.findFirst({
    where: { orderNumber: { startsWith: "ORD-" } },
    orderBy: { id: "desc" },
    select: { orderNumber: true },
  });
  const orderNumber = `ORD-${String((lastOrder ? parseInt(lastOrder.orderNumber.slice(4)) : 0) + 1).padStart(5, "0")}`;

  const lastOrderWithInvoice = await prisma.order.findFirst({
    where: { invoiceNumber: { startsWith: "INV-" } },
    orderBy: { id: "desc" },
    select: { invoiceNumber: true },
  });
  const invoiceNumber = `INV-${String((lastOrderWithInvoice ? parseInt(lastOrderWithInvoice.invoiceNumber.slice(4)) : 0) + 1).padStart(5, "0")}`;

  const productIds = items.map((i) => i.productId).filter((id) => Number.isInteger(id));
  const products = productIds.length
    ? await prisma.product.findMany({ where: { id: { in: productIds } }, select: { id: true, weight: true, addons: true } })
    : [];
  const weightMap = Object.fromEntries(products.map((p) => [p.id, p.weight]));
  const addonsMap = Object.fromEntries(products.map((p) => [p.id, p.addons]));

  function resolveWeight(productId, selectedAddons) {
    const base = weightMap[productId] ?? null;
    const addons = addonsMap[productId];
    if (!addons || !selectedAddons) return base;
    let addonWeight = 0;
    for (const group of addons) {
      if (group.type !== "select") continue;
      const selected = selectedAddons[group.name];
      if (!selected) continue;
      const opt = group.options?.find((o) => o.label === selected);
      if (opt?.weight != null) addonWeight += parseFloat(opt.weight) || 0;
    }
    if (addonWeight === 0) return base;
    return (base ?? 0) + addonWeight;
  }

  function extractGoldColor(selectedVariants) {
    const key = Object.keys(selectedVariants || {}).find((k) => /gold/i.test(k));
    return key ? selectedVariants[key] : null;
  }

  // creating the order
  const order = await prisma.order.create({
    data: {
      orderNumber,
      invoiceNumber,
      userId,
      customerName: user.name,
      customerEmail: user.email,
      customerPhone: phone || null,
      deliveryAddress,
      notes: notes || null,
      giftMessage: giftMessage || null,
      total,
      voucherCode: voucherCode || null,
      voucherDiscount: voucherDiscount || null,
      source: "web",
      status: "ordered",
      items: {
        create: items.map((i) => {
          const vLine = Object.entries(i.selectedVariants || {}).map(([, v]) => v).filter(Boolean).join(" · ");
          const aLine = Object.entries(i.selectedAddons || {}).filter(([, v]) => v).map(([, v]) => v).join(" · ");
          const description = [vLine, aLine].filter(Boolean).join(" · ") || null;
          return {
            productId: Number.isInteger(i.productId) ? i.productId : null,
            productName: i.productName,
            price: parseFloat(i.price),
            quantity: parseInt(i.quantity),
            addons: i.selectedAddons ?? null,
            weight: i.productId ? resolveWeight(i.productId, i.selectedAddons) : null,
            imageUrl: i.image ?? null,
            description,
            goldColor: extractGoldColor(i.selectedVariants),
          };
        }),
      },
    },
  });

  await prisma.invoice.create({
    data: {
      invoiceNumber,
      orderId: order.id,
      customerName: user.name,
      customerEmail: user.email,
      notes: notes || null,
      total: order.total,
      address: deliveryAddress || null,
      items: {
        create: items.map((i) => ({
          name: i.productName,
          price: parseFloat(i.price),
          quantity: parseInt(i.quantity),
        })),
      },
    },
  }).catch(() => {});

  if (voucherCode) {
    await prisma.voucher.update({
      where: { code: voucherCode },
      data: { usedAt: new Date(), usedByEmail: user.email, orderId: order.id },
    }).catch(() => {});
  }

  // Stage gift card voucher records (email sent later after payment confirmed)
  await stageGiftCards(order.id, items, user.name).catch((err) => console.error("[GiftCard] stageGiftCards FAILED:", err));

  const origin = request.headers.get("origin") || "http://localhost:3000";
  const callbackUrl = `${origin}/checkout/callback`;

  let upResult;
  try {
    upResult = await createCharge({
      orderNumber,
      amount: total,
      customerName: user.name,
      customerEmail: user.email,
      customerMobile,
      returnUrl: callbackUrl,
      cancelUrl: callbackUrl,
      items,
      discount: voucherDiscount ?? null,
    });
  } catch (err) {
    await prisma.order.delete({ where: { id: order.id } });
    await prisma.voucher.deleteMany({ where: { orderId: order.id, type: "gift_card" } }).catch(() => {});
    if (voucherCode) await prisma.voucher.update({ where: { code: voucherCode }, data: { usedAt: null, usedByEmail: null, orderId: null } }).catch(() => {});
    return NextResponse.json({ error: err.message || "Payment gateway error." }, { status: 502 });
  }

  return NextResponse.json({
    paymentUrl: upResult.data.link,
    orderNumber,
  });
}
