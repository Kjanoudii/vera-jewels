import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function DELETE(req, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  await prisma.contactMessage.delete({ where: { id: Number(id) } });
  return new NextResponse(null, { status: 204 });
}
