import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin, requireStaff } from "@/lib/auth";
import { sendOrderConfirmationEmail } from "@/lib/email";

export async function POST(req, { params }) {
  const { error } = await requireStaff();
  if (error) return error;

  const { id: rawId } = await params;
  const id = parseInt(rawId);
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: { product: { select: { weight: true, images: true } } },
      },
    },
  });

  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (!order.customerEmail) return NextResponse.json({ error: "No email on this order" }, { status: 400 });

  const emailOrder = {
    ...order,
    user: { civilId: "" },
  };

  const enrichedItems = order.items.map((i) => ({
    ...i,
    weight: i.weight ?? i.product?.weight ?? null,
    image: i.product?.images?.[0] ?? null,
    description: i.description ?? "",
  }));

  try {
    await sendOrderConfirmationEmail(emailOrder, enrichedItems);
  } catch (err) {
    console.error("Email send failed:", err);
    return NextResponse.json({ error: "Failed to send email", detail: err.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
