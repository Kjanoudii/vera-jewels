import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireStaff } from "@/lib/auth";

export async function PUT(request, { params }) {
  const { error } = await requireStaff();
  if (error) return error;

  const { id } = await params;
  const orderId = parseInt(id);
  const { items } = await request.json();

  if (!Array.isArray(items) || items.length === 0)
    return NextResponse.json({ error: "Items required" }, { status: 400 });

  await prisma.orderItem.deleteMany({ where: { orderId } });
  await prisma.orderItem.createMany({
    data: items.map((item) => ({
      orderId,
      productName: item.productName || "Custom Order",
      description: item.description || null,
      quantity: parseInt(item.quantity) || 1,
      price: parseFloat(item.price) || 0,
      weight: item.weight !== "" && item.weight != null ? parseFloat(item.weight) : null,
      carats: item.carats !== "" && item.carats != null ? parseFloat(item.carats) : null,
      goldColor: item.goldColor?.trim() || null,
      itemDiscount: item.itemDiscount != null && item.itemDiscount !== "" ? parseFloat(item.itemDiscount) : 0,
      cost: item.cost !== "" && item.cost != null ? parseFloat(item.cost) : null,
    })),
  });

  return NextResponse.json({ ok: true });
}
