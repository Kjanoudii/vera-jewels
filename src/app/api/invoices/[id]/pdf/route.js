import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { buildInvoicePdf } from "@/lib/invoicePdf";

export async function GET(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const invoice = await prisma.invoice.findUnique({
    where: { id: parseInt(id) },
    include: { items: true },
  });
  if (!invoice) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const [repairJob, orderItems, disclaimerSetting] = await Promise.all([
    invoice.orderId ? prisma.repairJob.findFirst({ where: { orderId: invoice.orderId } }) : null,
    invoice.orderId ? prisma.orderItem.findMany({ where: { orderId: invoice.orderId } }) : [],
    prisma.siteSettings.findUnique({ where: { key: "disclaimer" } }),
  ]);
  const isRepair = !!repairJob;

  // Shape invoice into the format buildInvoicePdf expects
  const fakeOrder = {
    invoiceNumber: invoice.invoiceNumber,
    orderNumber: invoice.invoiceNumber,
    customerName: invoice.customerName,
    customerEmail: invoice.customerEmail,
    customerPhone: invoice.customerPhone,
    deliveryAddress: invoice.address,
    notes: invoice.notes,
    total: invoice.total,
    createdAt: invoice.createdAt,
    user: { civilId: invoice.civilId ?? "" },
  };

  const enrichedItems = invoice.items.map((i) => {
    const orderItem = orderItems.find((oi) => oi.productName === i.name);
    return {
      productName: i.name,
      price: i.price,
      quantity: i.quantity,
      weight: i.weight ?? null,
      carats: i.carats ?? null,
      image: i.imageUrl ?? orderItem?.imageUrl ?? null,
      description: i.description ?? "",
    };
  });

  const disclaimer = disclaimerSetting?.value || undefined;
  const pdfBuffer = await buildInvoicePdf(fakeOrder, enrichedItems, { isRepair, disclaimer });

  return new NextResponse(pdfBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="invoice-${invoice.invoiceNumber}.pdf"`,
    },
  });
}
