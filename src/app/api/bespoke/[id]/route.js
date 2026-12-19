import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const { status, notes } = await request.json();

  const inquiry = await prisma.bespokeInquiry.update({
    where: { id: parseInt(id) },
    data: {
      ...(status !== undefined && { status }),
      ...(notes !== undefined && { notes }),
    },
  });

  return NextResponse.json(inquiry);
}

export async function GET(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const inquiry = await prisma.bespokeInquiry.findUnique({ where: { id: parseInt(id) } });
  if (!inquiry) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(inquiry);
}

export async function DELETE(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  await prisma.bespokeInquiry.delete({ where: { id: parseInt(id) } });
  return NextResponse.json({ ok: true });
}
