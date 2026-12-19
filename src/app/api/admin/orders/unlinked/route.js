import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";

  const orders = await prisma.order.findMany({
    where: {
      userId: null,
      ...(q && {
        OR: [
          { orderNumber: { contains: q, mode: "insensitive" } },
          { customerName: { contains: q, mode: "insensitive" } },
          { customerPhone: { contains: q } },
        ],
      }),
    },
    orderBy: { createdAt: "desc" },
    take: 10,
    select: { id: true, orderNumber: true, customerName: true, customerPhone: true, total: true, createdAt: true },
  });

  return NextResponse.json(orders);
}
