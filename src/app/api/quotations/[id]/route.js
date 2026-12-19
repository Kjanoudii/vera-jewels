import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireStaff, requireAdmin } from "@/lib/auth";

export async function GET(request, { params }) {
  const { error } = await requireStaff();
  if (error) return error;

  const { id } = await params;
  const quotation = await prisma.quotation.findUnique({
    where: { id: parseInt(id) },
    include: { items: true },
  });
  if (!quotation) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(quotation);
}

export async function PATCH(request, { params }) {
  const { error } = await requireStaff();
  if (error) return error;

  const { id } = await params;
  const { status, notes } = await request.json();

  const quotation = await prisma.quotation.update({
    where: { id: parseInt(id) },
    data: {
      ...(status !== undefined && { status }),
      ...(notes !== undefined && { notes }),
    },
    include: { items: true },
  });
  return NextResponse.json(quotation);
}

export async function DELETE(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  await prisma.quotation.delete({ where: { id: parseInt(id) } });
  return NextResponse.json({ ok: true });
}
