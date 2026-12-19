import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const collections = await prisma.collection.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json(collections);
}

export async function POST(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { name, slug, image } = await request.json();
  if (!name || !slug) return NextResponse.json({ error: "Name and slug required" }, { status: 400 });
  const collection = await prisma.collection.create({ data: { name, slug, image: image || null } });
  return NextResponse.json(collection, { status: 201 });
}
