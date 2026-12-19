import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function DELETE(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;
  const { id } = await params;
  await prisma.voucher.delete({ where: { id: Number(id) } });
  return NextResponse.json({ ok: true });
}
