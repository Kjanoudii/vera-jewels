import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireStaff } from "@/lib/auth";

export async function POST(request, { params }) {
  const { error } = await requireStaff();
  if (error) return error;

  const { id } = await params;
  const quotation = await prisma.quotation.findUnique({
    where: { id: parseInt(id) },
    include: { items: true },
  });
  if (!quotation) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (quotation.status === "converted") return NextResponse.json({ error: "Already converted" }, { status: 400 });

  const count = await prisma.order.count();
  const orderNumber = `ORD-${String(count + 1).padStart(5, "0")}`;

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        orderNumber,
        customerName: quotation.customerName,
        customerPhone: quotation.customerPhone || null,
        customerEmail: quotation.customerEmail || null,
        notes: quotation.notes || null,
        total: quotation.total,
        source: "custom",
        status: "processing",
        items: {
          create: quotation.items.map((i) => ({
            productName: i.name,
            description: i.description || null,
            price: i.price,
            quantity: i.quantity,
            weight: i.weight ?? null,
            carats: i.carats ?? null,
            imageUrl: i.imageUrl ?? null,
          })),
        },
      },
    });

    await tx.quotation.update({
      where: { id: quotation.id },
      data: { status: "converted", orderId: created.id },
    });

    return created;
  });

  return NextResponse.json({ orderId: order.id, orderNumber: order.orderNumber });
}
