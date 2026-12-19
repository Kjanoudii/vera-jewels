import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json(categories);
}

export async function POST(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { name, slug, image } = await request.json();
  if (!name || !slug) return NextResponse.json({ error: "Name and slug required" }, { status: 400 });
  const category = await prisma.category.create({ data: { name, slug, image: image || null } });
  revalidatePath("/categories");
  revalidatePath("/");
  return NextResponse.json(category, { status: 201 });
}
