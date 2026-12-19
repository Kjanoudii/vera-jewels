import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

async function uniqueSku() {
  let candidate;
  do {
    candidate = "SKU-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  } while (await prisma.product.findFirst({ where: { sku: candidate } }));
  return candidate;
}

async function uniqueSlug(base) {
  let candidate = `${base}-copy`;
  let i = 2;
  while (await prisma.product.findUnique({ where: { slug: candidate } })) {
    candidate = `${base}-copy-${i++}`;
  }
  return candidate;
}

async function uniqueName(base) {
  // Strip any existing "(Copy)" or "(Copy N)" suffix to get the clean base
  const cleanBase = base.replace(/ \(Copy(?: \d+)?\)$/, "");
  let candidate = `${cleanBase} (Copy)`;
  let i = 2;
  while (await prisma.product.findFirst({ where: { name: candidate } })) {
    candidate = `${cleanBase} (Copy ${i++})`;
  }
  return candidate;
}

export async function POST(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const original = await prisma.product.findUnique({ where: { id: parseInt(id) } });
  if (!original) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { id: _id, createdAt: _c, updatedAt: _u, slug, sku, ...rest } = original;

  const copy = await prisma.product.create({
    data: {
      ...rest,
      name: await uniqueName(original.name),
      slug: await uniqueSlug(slug),
      sku: await uniqueSku(),
      stock: 0,
      hidden: true,
    },
  });

  return NextResponse.json({ id: copy.id }, { status: 201 });
}
