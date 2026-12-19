import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getSessionUser, requireAdmin } from "@/lib/auth";
import { sendInquiryEmails } from "@/lib/email";

export async function POST(request) {
  const body = await request.json();
  const { referenceImage, budget, bsghColor, goldColor, preferredTime, name, phone, email, notes } = body;

  if (!budget || !preferredTime || !name || !phone) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const sessionUser = await getSessionUser();

  const inquiry = await prisma.bespokeInquiry.create({
    data: {
      referenceImage: referenceImage ?? null,
      budget,
      bsghColor: bsghColor ?? null,
      goldColor: goldColor ?? null,
      preferredTime,
      name,
      phone,
      email: email ?? null,
      notes: notes ?? null,
      userId: sessionUser?.id ?? null,
    },
  });

  sendInquiryEmails({ name, phone, email, budget, preferredTime, goldColor, bsghColor, notes }).catch(() => {});

  return NextResponse.json(inquiry, { status: 201 });
}

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const inquiries = await prisma.bespokeInquiry.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(inquiries);
}
