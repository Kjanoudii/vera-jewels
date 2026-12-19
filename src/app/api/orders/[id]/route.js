import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin, requireStaff } from "@/lib/auth";
import { logActivity } from "@/lib/activityLog";

export async function GET(request, { params }) {
  const { error } = await requireStaff();
  if (error) return error;

  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id: parseInt(id) },
    include: { items: true },
  });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(order);
}

export async function PATCH(request, { params }) {
  const { error, user } = await requireStaff();
  if (error) return error;

  const { id } = await params;
  const body = await request.json();
  const { status, notes, total, downPaymentAmount, amountReceived, referencePhoto, disclaimer, goldColor, userId, createdAt, paymentMethod } = body;

  const before = await prisma.order.findUnique({ where: { id: parseInt(id) }, select: { status: true, orderNumber: true } });

  const order = await prisma.order.update({
    where: { id: parseInt(id) },
    data: {
      ...(status !== undefined && { status }),
      ...(notes !== undefined && { notes }),
      ...(total !== undefined && { total: parseFloat(total), priceEdited: true }),
      ...(downPaymentAmount !== undefined && { downPaymentAmount: downPaymentAmount === null ? null : parseFloat(downPaymentAmount) }),
      ...(amountReceived !== undefined && { amountReceived: amountReceived === null ? null : parseFloat(amountReceived) }),
      ...(referencePhoto !== undefined && { referencePhoto: referencePhoto || null }),
      ...(disclaimer !== undefined && { disclaimer }),
      ...(goldColor !== undefined && { goldColor: goldColor || null }),
      ...(userId !== undefined && { userId }),
      ...(paymentMethod !== undefined && { paymentMethod: paymentMethod || null }),
      ...(createdAt !== undefined && { createdAt: new Date(createdAt) }),
    },
    include: { items: true },
  });

  const meta = {};
  if (status !== undefined && before?.status !== status) meta.statusChange = { from: before?.status, to: status };
  await logActivity({
    action: "order.updated",
    entityType: "order",
    entityId: order.id,
    entityLabel: order.orderNumber,
    userId: user?.id ?? null,
    meta: Object.keys(meta).length ? meta : undefined,
  });

  return NextResponse.json(order);
}

export async function DELETE(request, { params }) {
  const { error, user } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const orderId = parseInt(id);
  const order = await prisma.order.findUnique({ where: { id: orderId }, select: { orderNumber: true } });
  await prisma.repairJob.deleteMany({ where: { orderId } });
  await prisma.order.delete({ where: { id: orderId } });
  await logActivity({
    action: "order.deleted",
    entityType: "order",
    entityId: orderId,
    entityLabel: order?.orderNumber ?? null,
    userId: user?.id ?? null,
  });
  return NextResponse.json({ ok: true });
}
