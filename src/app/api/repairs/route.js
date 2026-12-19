import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const jobs = await prisma.repairJob.findMany({
    include: { order: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(jobs);
}

export async function POST(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { orderId, itemName, imageUrl, repairValue, notes } = await request.json();

  if (!orderId || !itemName) {
    return NextResponse.json({ error: "Order and item are required" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { user: true } });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  const count = await prisma.repairJob.count();
  const jobNumber = `REP-${String(count + 1).padStart(5, "0")}`;

  const job = await prisma.repairJob.create({
    data: {
      jobNumber,
      orderId,
      itemName,
      repairValue: parseFloat(repairValue) || 0,
      notes: notes || null,
    },
    include: { order: true },
  });

  return NextResponse.json(job, { status: 201 });
}
