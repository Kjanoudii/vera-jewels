import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(req, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const updated = await prisma.contactMessage.update({
    where: { id: Number(id) },
    data: { read: true },
  });
  return NextResponse.json(updated);
}
