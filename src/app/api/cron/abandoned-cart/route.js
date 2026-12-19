import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { sendCartAbandonmentEmail } from "@/lib/email";

export async function GET(request) {
  const secret = request.headers.get("x-cron-secret");
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);

  const carts = await prisma.abandonedCart.findMany({
    where: {
      scheduledEmailId: null,
      updatedAt: { lte: twoHoursAgo },
    },
  });

  let sent = 0;
  for (const cart of carts) {
    try {
      await sendCartAbandonmentEmail({
        email: cart.email,
        name: cart.name,
        items: cart.cartJson,
      });
      await prisma.abandonedCart.update({
        where: { id: cart.id },
        data: { scheduledEmailId: "sent" },
      });
      sent++;
    } catch (err) {
      console.error(`[AbandonedCart] Failed for ${cart.email}:`, err);
    }
  }

  return NextResponse.json({ processed: carts.length, sent });
}
