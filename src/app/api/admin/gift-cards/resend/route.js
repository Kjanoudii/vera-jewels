import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { sendGiftCardEmail } from "@/lib/email";

export async function POST(request) {
  const { voucherId } = await request.json();
  if (!voucherId) return NextResponse.json({ error: "voucherId required" }, { status: 400 });

  const voucher = await prisma.voucher.findUnique({ where: { id: voucherId } });
  if (!voucher) return NextResponse.json({ error: "Voucher not found" }, { status: 404 });
  if (!voucher.recipientEmail) return NextResponse.json({ error: "No recipient email on this voucher" }, { status: 400 });

  await sendGiftCardEmail({
    recipientEmail: voucher.recipientEmail,
    senderName: voucher.senderName || "Vera Jewels",
    message: voucher.message,
    code: voucher.code,
    amount: voucher.value,
    currency: "KD",
  });

  return NextResponse.json({ ok: true });
}
