import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { buildInvoicePdf } from "@/lib/invoicePdf";

export async function GET(request, { params: rawParams }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await rawParams;

  const order = await prisma.order.findUnique({
    where: { id: parseInt(id) },
    include: { items: true, user: { select: { email: true, phone: true } } },
  });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  const productIds = order.items.map((i) => i.productId).filter(Boolean);

  const [productsById, allProducts, disclaimerSetting] = await Promise.all([
    productIds.length
      ? prisma.product.findMany({
          where: { id: { in: productIds } },
          select: { id: true, name: true, images: true, weight: true, carats: true },
        })
      : [],
    prisma.product.findMany({
      select: { id: true, name: true, images: true, weight: true, carats: true },
    }),
    prisma.siteSettings.findUnique({ where: { key: "disclaimer" } }),
  ]);

  const normalize = (s) => s.toLowerCase().replace(/[\s\-–—]+/g, " ").trim();
  const imageMapById  = Object.fromEntries(productsById.map((p) => [p.id, p.images[0] ?? null]));
  const weightMapById = Object.fromEntries(productsById.map((p) => [p.id, p.weight]));
  const caratsMapById = Object.fromEntries(productsById.map((p) => [p.id, p.carats]));
const findByName = (name) => allProducts.find((p) => normalize(p.name) === normalize(name));

  const enrichedItems = order.items.map((i) => {
    const byName = !i.productId ? findByName(i.productName) : null;
    return {
      ...i,
      weight: i.weight ?? (i.productId ? (weightMapById[i.productId] ?? null) : (byName?.weight ?? null)),
      carats: i.carats ?? (i.productId ? (caratsMapById[i.productId] ?? null) : (byName?.carats ?? null)),
      image: i.imageUrl ?? (i.productId ? (imageMapById[i.productId] ?? null) : (byName?.images[0] ?? null)),
      description: i.description ?? "",
    };
  });

  const disclaimer = order.disclaimer || disclaimerSetting?.value || undefined;
  const sanitizedOrder = {
    ...order,
    customerEmail: order.user?.email || (order.customerEmail?.endsWith("@vera.local") ? null : order.customerEmail),
    customerPhone: order.user?.phone || order.customerPhone,
  };
  const pdfBuffer = await buildInvoicePdf(sanitizedOrder, enrichedItems, { disclaimer });

  return new NextResponse(pdfBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="invoice-${order.orderNumber}.pdf"`,
    },
  });
}
