import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireStaff } from "@/lib/auth";

export async function PATCH(request) {
  const { error } = await requireStaff();
  if (error) return error;

  const { ids, status } = await request.json();
  if (!ids?.length || !status) {
    return NextResponse.json({ error: "ids and status are required" }, { status: 400 });
  }

  await prisma.order.updateMany({
    where: { id: { in: ids } },
    data: { status },
  });

  return NextResponse.json({ updated: ids.length });
}
