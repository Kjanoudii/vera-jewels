import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  const vouchers = await prisma.voucher.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(vouchers);
}

export async function POST(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { code, type, value, expiresAt } = await request.json();
  if (!code || !type || !value) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  try {
    const voucher = await prisma.voucher.create({
      data: {
        code: code.toUpperCase().trim(),
        type,
        value: parseFloat(value),
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
    });
    return NextResponse.json(voucher, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Code already exists" }, { status: 409 });
  }
}
