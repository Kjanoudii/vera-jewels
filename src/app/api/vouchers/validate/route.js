import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function POST(request) {
  const { code, subtotal } = await request.json();
  if (!code) return NextResponse.json({ error: "No code provided" }, { status: 400 });

  const voucher = await prisma.voucher.findUnique({ where: { code: code.toUpperCase().trim() } });

  if (!voucher) return NextResponse.json({ error: "Invalid voucher code" }, { status: 404 });
  if (voucher.usedAt) return NextResponse.json({ error: "This voucher has already been used" }, { status: 410 });
  if (voucher.expiresAt && new Date(voucher.expiresAt) < new Date()) {
    return NextResponse.json({ error: "This voucher has expired" }, { status: 410 });
  }

  const discount = voucher.type === "percentage"
    ? (subtotal * voucher.value) / 100
    : Math.min(voucher.value, subtotal);

  return NextResponse.json({ valid: true, type: voucher.type, value: voucher.value, discount });
}
