import { NextResponse } from "next/server";
import { sendGiftCardEmail } from "@/lib/email";
import prisma from "@/lib/db";

export async function POST() {
  const product = await prisma.product.findFirst({
    where: { categorySlug: "gift-voucher" },
    select: { images: true, currency: true },
  }).catch(() => null);

  await sendGiftCardEmail({
    recipientEmail: "janoudikhaled@gmail.com",
    senderName: "Vera Jewels Test",
    message: "This is a test gift card email.",
    code: "GV-TEST-0001",
    amount: 100,
    currency: product?.currency || "KD",
    voucherImageUrl: product?.images?.[0] ?? null,
  });

  return NextResponse.json({ ok: true });
}
