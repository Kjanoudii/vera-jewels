export const dynamic = 'force-dynamic'
import { checkPayment } from "@/lib/upayments";
import prisma from "@/lib/db";
import { sendOrderConfirmationEmail, cancelScheduledEmail } from "@/lib/email";
import { sendStagedGiftCards } from "@/lib/giftCard";
import CallbackClient from "./CallbackClient";

export default async function CallbackPage({ searchParams }) {
  const params = await searchParams;
  const directResult = params.result;
  const directOrderNumber = params.requested_order_id ?? params.trn_udf;

  if (directResult && directOrderNumber) {
    const paid = directResult === "CAPTURED";
    let orderNumber = directOrderNumber;

    if (paid) {
      try {
        const order = await prisma.order.findUnique({
          where: { orderNumber },
          include: { items: true },
        });
        if (order?.status === "processing") {
          const productIds = order.items.map((i) => i.productId).filter(Boolean);
          const products = productIds.length
            ? await prisma.product.findMany({ where: { id: { in: productIds } }, select: { id: true, images: true, shortDescription: true } })
            : [];
          const imgMap = Object.fromEntries(products.map((p) => [p.id, p.images[0] ?? null]));
          const descMap = Object.fromEntries(products.map((p) => [p.id, p.shortDescription ?? ""]));
          const enrichedItems = order.items.map((i) => ({
            ...i,
            image: i.productId ? (imgMap[i.productId] ?? null) : null,
            description: i.productId ? (descMap[i.productId] ?? "") : "",
          }));

          await sendOrderConfirmationEmail(order, enrichedItems).catch(() => {});
          if (order.userId) {
            const cart = await prisma.abandonedCart.findUnique({ where: { userId: order.userId } });
            if (cart?.scheduledEmailId) await cancelScheduledEmail(cart.scheduledEmailId);
            await prisma.abandonedCart.deleteMany({ where: { userId: order.userId } }).catch(() => {});
          }
          await sendStagedGiftCards(order.id).catch(() => {});
        }
      } catch (err) {
        console.error("Callback order update failed:", err);
      }
    }

    return <CallbackClient paid={paid} orderNumber={orderNumber} />;
  }

  const paymentId = params.track_id ?? params.trackId ?? params.paymentId ?? params.Id ?? params.id;

  if (!paymentId) {
    return <CallbackClient paid={false} orderNumber={null} />;
  }

  let paid = false;
  let orderNumber = null;

  try {
    const result = await checkPayment(paymentId);
    if (result?.status) {
      const tx = result.data?.transaction;
      paid = tx?.result === "CAPTURED" || tx?.status === "done";
      orderNumber = tx?.order_id;

      if (paid && orderNumber) {
        const order = await prisma.order.findUnique({
          where: { orderNumber },
          include: { items: true },
        });
        if (order?.status === "processing") {
          const productIds = order.items.map((i) => i.productId).filter(Boolean);
          const products = productIds.length
            ? await prisma.product.findMany({ where: { id: { in: productIds } }, select: { id: true, images: true, shortDescription: true } })
            : [];
          const imgMap = Object.fromEntries(products.map((p) => [p.id, p.images[0] ?? null]));
          const descMap = Object.fromEntries(products.map((p) => [p.id, p.shortDescription ?? ""]));
          const enrichedItems = order.items.map((i) => ({
            ...i,
            image: i.productId ? (imgMap[i.productId] ?? null) : null,
            description: i.productId ? (descMap[i.productId] ?? "") : "",
          }));

          await sendOrderConfirmationEmail(order, enrichedItems).catch(() => {});
          if (order.userId) {
            const cart = await prisma.abandonedCart.findUnique({ where: { userId: order.userId } });
            if (cart?.scheduledEmailId) await cancelScheduledEmail(cart.scheduledEmailId);
            await prisma.abandonedCart.deleteMany({ where: { userId: order.userId } }).catch(() => {});
          }
          await sendStagedGiftCards(order.id).catch(() => {});
        }
      }
    }
  } catch {
    paid = false;
  }

  return <CallbackClient paid={paid} orderNumber={orderNumber} />;
}
