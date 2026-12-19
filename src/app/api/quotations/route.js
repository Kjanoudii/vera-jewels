import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireStaff } from "@/lib/auth";

export async function GET() {
  const { error } = await requireStaff();
  if (error) return error;

  const quotations = await prisma.quotation.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(quotations);
}

export async function POST(request) {
  const { error } = await requireStaff();
  if (error) return error;

  const { customerName, customerPhone, customerEmail, notes, items, discount, discountType } = await request.json();

  if (!customerName?.trim()) return NextResponse.json({ error: "Customer name is required" }, { status: 400 });
  if (!items?.length) return NextResponse.json({ error: "At least one line item is required" }, { status: 400 });

  const count = await prisma.quotation.count();
  const quotationNumber = `QUO-${String(count + 1).padStart(5, "0")}`;

  const subtotal = items.reduce((s, i) => s + parseFloat(i.price) * parseInt(i.quantity), 0);
  let total = subtotal;
  if (discountType === "percentage") total = subtotal * (1 - (discount || 0) / 100);
  else if (discountType === "fixed") total = Math.max(0, subtotal - (discount || 0));

  const quotation = await prisma.quotation.create({
    data: {
      quotationNumber,
      customerName: customerName.trim(),
      customerPhone: customerPhone || null,
      customerEmail: customerEmail || null,
      notes: notes || null,
      total,
      discount: discount || 0,
      discountType: discountType || null,
      items: {
        create: items.map((i) => ({
          name: i.name.trim(),
          description: i.description?.trim() || null,
          price: parseFloat(i.price),
          quantity: parseInt(i.quantity) || 1,
          weight: i.weight != null && i.weight !== "" ? parseFloat(i.weight) : null,
          carats: i.carats != null && i.carats !== "" ? parseFloat(i.carats) : null,
          imageUrl: i.imageUrl || null,
        })),
      },
    },
    include: { items: true },
  });

  return NextResponse.json(quotation, { status: 201 });
}
