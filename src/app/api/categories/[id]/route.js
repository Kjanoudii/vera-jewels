import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function PUT(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const { name, slug, image, hiddenFromPage, hiddenFromNav } = await request.json();
  const category = await prisma.category.update({
    where: { id: parseInt(id) },
    data: {
      name, slug, image: image ?? null,
      ...(hiddenFromPage !== undefined && { hiddenFromPage }),
      ...(hiddenFromNav !== undefined && { hiddenFromNav }),
    },
  });
  revalidatePath("/categories");
  revalidatePath("/");
  return NextResponse.json(category);
}

export async function DELETE(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const category = await prisma.category.findUnique({ where: { id: parseInt(id) } });
  if (!category) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const count = await prisma.product.count({ where: { categorySlug: category.slug } });
  if (count > 0) {
    return NextResponse.json(
      { error: `Cannot delete - ${count} product${count !== 1 ? "s are" : " is"} assigned to this category.` },
      { status: 409 }
    );
  }

  await prisma.category.delete({ where: { id: parseInt(id) } });
  revalidatePath("/categories");
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
