import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { checkPayment } from "@/lib/upayments";
import { sendOrderConfirmationEmail } from "@/lib/email";
import { sendStagedGiftCards } from "@/lib/giftCard";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const trackId = searchParams.get("track_id") ?? searchParams.get("trackId") ?? searchParams.get("paymentId");

  if (!trackId) return NextResponse.json({ error: "Missing trackId" }, { status: 400 });

  const result = await checkPayment(trackId);

  if (!result?.status) {
    return NextResponse.json({ error: "Could not verify payment" }, { status: 502 });
  }

  const tx = result.data?.transaction;
  const paid = tx?.result === "CAPTURED" || tx?.status === "done";
  const orderNumber = tx?.order_id;

  if (!orderNumber) return NextResponse.json({ error: "Order reference missing" }, { status: 400 });

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  if (paid && order.status === "processing") {
    const itemsWithProduct = order.items.filter((i) => i.productId);

    await prisma.$transaction(async (tx) => {
      await tx.order.update({ where: { orderNumber }, data: { status: "processing" } });
      for (const item of itemsWithProduct) {
        await tx.$executeRaw`
          UPDATE "Product"
          SET stock = GREATEST(0, stock - ${item.quantity})
          WHERE id = ${item.productId}
        `;
      }
    });

    const productIds = order.items.map((i) => i.productId).filter(Boolean);
    const products = productIds.length
      ? await prisma.product.findMany({ where: { id: { in: productIds } }, select: { id: true, images: true, shortDescription: true, description: true, carats: true } })
      : [];
    const imageMap = Object.fromEntries(products.map((p) => [p.id, p.images[0] ?? null]));
    const stripHtml = (s) => (s || "").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim();
    const descMap = Object.fromEntries(products.map((p) => [p.id, stripHtml(p.shortDescription) || p.description || ""]));
    const caratsMap = Object.fromEntries(products.map((p) => [p.id, p.carats ?? null]));
    const enrichedItems = order.items.map((i) => ({
      ...i,
      image: i.productId ? (imageMap[i.productId] ?? null) : null,
      description: i.description ?? "",
      carats: i.productId ? (caratsMap[i.productId] ?? null) : null,
    }));

    sendOrderConfirmationEmail(order, enrichedItems).catch((err) => console.error("Invoice email failed:", err));
    await sendStagedGiftCards(order.id).catch((err) => console.error("Gift card processing failed:", err));
  }

  return NextResponse.json({ paid, orderNumber, status: paid ? "processing" : order.status });
}
