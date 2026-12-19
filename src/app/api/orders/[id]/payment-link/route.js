import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import prisma from "@/lib/db";
import { sendPayment } from "@/lib/myfatoorah";

export async function POST(request, { params }) {
  const { error } = await requireStaff();
  if (error) return error;

  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id: parseInt(id) },
    include: { items: true },
  });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const callbackUrl = `${baseUrl}/checkout/callback`;
  const mobile = (order.customerPhone || "").replace(/\D/g, "").replace(/^965/, "");

  const mfResult = await sendPayment({
    orderNumber: order.orderNumber,
    amount: order.total,
    customerName: order.customerName,
    customerEmail: order.customerEmail || "noreply@verajewels.com",
    customerMobile: mobile,
    callbackUrl,
    errorUrl: callbackUrl,
    items: order.items,
    discount: null,
  });

  if (!mfResult?.IsSuccess) {
    console.error("MyFatoorah payment link error:", JSON.stringify(mfResult, null, 2));
    return NextResponse.json({ error: mfResult?.Message || "Failed to generate payment link" }, { status: 502 });
  }

  await prisma.order.update({
    where: { id: order.id },
    data: { paymentId: String(mfResult.Data.InvoiceId) },
  });

  return NextResponse.json({ url: mfResult.Data.InvoiceURL ?? mfResult.Data.PaymentURL });
}
