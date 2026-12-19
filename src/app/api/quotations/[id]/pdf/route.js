import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { buildQuotationPdf } from "@/lib/quotationPdf";

export async function GET(request, { params }) {
  const { error } = await requireStaff();
  if (error) return error;

  const { id } = await params;
  const quotation = await prisma.quotation.findUnique({
    where: { id: parseInt(id) },
    include: { items: true },
  });
  if (!quotation) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const pdfBuffer = await buildQuotationPdf(quotation, quotation.items);

  return new NextResponse(pdfBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="quotation-${quotation.quotationNumber}.pdf"`,
    },
  });
}
