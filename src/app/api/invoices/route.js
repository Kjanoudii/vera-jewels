import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const invoices = await prisma.invoice.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(invoices);
}

export async function POST(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { customerName, customerPhone, customerEmail, address, notes, paymentMethod, items, discount, orderId, invoiceDate } = await request.json();

  if (!customerName?.trim()) return NextResponse.json({ error: "Customer name is required" }, { status: 400 });
  if (!items?.length) return NextResponse.json({ error: "At least one line item is required" }, { status: 400 });

  const count = await prisma.invoice.count();
  const invoiceNumber = `INV-${String(count + 1).padStart(5, "0")}`;

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const total = Math.max(0, subtotal - (discount || 0));

  const invoice = await prisma.invoice.create({
    data: {
      invoiceNumber,
      ...(invoiceDate && { createdAt: new Date(invoiceDate) }),
      customerName: customerName.trim(),
      customerPhone: customerPhone || null,
      customerEmail: customerEmail || null,
      address: address || null,
      notes: notes || null,
      paymentMethod: paymentMethod || null,
      total,
      discount: discount || 0,
      orderId: orderId || null,
      items: {
        create: items.map((i) => ({
          name: i.name.trim(),
          description: i.description?.trim() || null,
          price: parseFloat(i.price),
          quantity: parseInt(i.quantity) || 1,
          weight: i.weight != null ? parseFloat(i.weight) : null,
          carats: i.carats != null ? parseFloat(i.carats) : null,
          imageUrl: i.imageUrl || null,
        })),
      },
    },
    include: { items: true },
  });

  return NextResponse.json(invoice, { status: 201 });
}
