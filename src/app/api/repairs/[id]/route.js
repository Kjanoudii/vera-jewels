import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const job = await prisma.repairJob.findUnique({
    where: { id: parseInt(id) },
    include: { order: { include: { items: true } } },
  });
  if (!job) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(job);
}

export async function PATCH(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const { status, notes, repairValue, itemName, disclaimer } = await request.json();

  const job = await prisma.repairJob.update({
    where: { id: parseInt(id) },
    data: {
      ...(status && { status }),
      ...(notes !== undefined && { notes }),
      ...(repairValue !== undefined && { repairValue: parseFloat(repairValue) || 0 }),
      ...(itemName !== undefined && { itemName }),
      ...(disclaimer !== undefined && { disclaimer: disclaimer || null }),
    },
    include: { order: true },
  });

  return NextResponse.json(job);
}

export async function DELETE(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  await prisma.repairJob.delete({ where: { id: parseInt(id) } });
  return NextResponse.json({ ok: true });
}
