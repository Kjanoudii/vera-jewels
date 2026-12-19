import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function PUT(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const { name, slug, image, hiddenFromPage, hiddenFromNav } = await request.json();
  const collection = await prisma.collection.update({
    where: { id: parseInt(id) },
    data: {
      name, slug, image: image ?? null,
      ...(hiddenFromPage !== undefined && { hiddenFromPage }),
      ...(hiddenFromNav !== undefined && { hiddenFromNav }),
    },
  });
  revalidatePath("/collections");
  revalidatePath("/");
  return NextResponse.json(collection);
}

export async function DELETE(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const collection = await prisma.collection.findUnique({ where: { id: parseInt(id) } });
  if (!collection) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const count = await prisma.product.count({ where: { collectionSlug: collection.slug } });
  if (count > 0) {
    return NextResponse.json(
      { error: `Cannot delete - ${count} product${count !== 1 ? "s are" : " is"} assigned to this collection.` },
      { status: 409 }
    );
  }

  await prisma.collection.delete({ where: { id: parseInt(id) } });
  revalidatePath("/collections");
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
