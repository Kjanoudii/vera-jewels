import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { buildInvoicePdf } from "@/lib/invoicePdf";

export async function GET(request, { params: rawParams }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await rawParams;

  const job = await prisma.repairJob.findUnique({
    where: { id: parseInt(id) },
    include: { order: true },
  });
  if (!job) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const disclaimerSetting = await prisma.siteSettings.findUnique({ where: { key: "disclaimer" } });

  const orderShape = {
    customerName:    job.order.customerName,
    customerPhone:   job.order.customerPhone ?? null,
    customerEmail:   job.order.customerEmail ?? null,
    deliveryAddress: job.order.deliveryAddress ?? null,
    total:           job.repairValue ?? 0,
    orderNumber:     job.jobNumber,
    createdAt:       job.createdAt,
    user:            null,
  };

  const items = [{
    productName: job.itemName,
    price:       job.repairValue ?? 0,
    quantity:    1,
    imageUrl:    job.imageUrl ?? null,
    image:       job.imageUrl ?? null,
    description: job.notes ?? "",
    weight:      null,
    carats:      null,
    goldColor:   null,
  }];

  const disclaimer = job.disclaimer || disclaimerSetting?.value || undefined;
  const pdfBuffer = await buildInvoicePdf(orderShape, items, { isRepair: true, disclaimer });

  return new NextResponse(pdfBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="repair-${job.jobNumber}.pdf"`,
    },
  });
}
