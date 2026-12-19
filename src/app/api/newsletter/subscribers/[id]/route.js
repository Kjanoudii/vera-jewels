import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function DELETE(req, { params }) {
  const { id } = await params;
  await prisma.newsletterSubscriber.delete({ where: { id: Number(id) } });
  return NextResponse.json({ ok: true });
}
