import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { extractVariantSkus, checkSkuConflict } from "@/lib/variantSkus";
import { logActivity } from "@/lib/activityLog";

export async function GET(request, { params }) {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id: parseInt(id) } });
  if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(product);
}

export async function PUT(request, { params }) {
  const { error, user } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const body = await request.json();

  const conflict = await checkSkuConflict(extractVariantSkus(body.variants), parseInt(id));
  if (conflict) return NextResponse.json({ error: conflict }, { status: 409 });

  const product = await prisma.product.update({
    where: { id: parseInt(id) },
    data: {
      name: body.name,
      slug: body.slug,
      sku: body.sku || null,
      stock: body.stock !== undefined ? Number(body.stock) : undefined,
      price: parseFloat(body.price),
      cost: body.cost != null && body.cost !== "" ? parseFloat(body.cost) : null,
      weight: body.weight != null ? parseFloat(body.weight) : null,
      carats: body.carats != null ? parseFloat(body.carats) : null,
      currency: body.currency,
      priceFrom: body.priceFrom ?? false,
      badge: body.badge || null,
      collectionName: body.collectionName || null,
      collectionSlug: body.collectionSlug || null,
      categoryName: body.categoryName,
      categorySlug: body.categorySlug,
      images: body.images || [],
      shortDescription: body.shortDescription || "",
      description: body.description,
      specs: body.specs || {},
      variants: body.variants || [],
      addons: body.addons || [],
      deliveryTime: body.deliveryTime,
      notesLabel: body.notesLabel || null,
      notes: body.notes || null,
      hidden: body.hidden ?? false,
      isCustomizable: body.isCustomizable ?? false,
      customizeType: body.isCustomizable ? (body.customizeType || null) : null,
      isEnameled: body.isCustomizable ? (body.isEnameled ?? false) : false,
      requiresPhoto: body.isCustomizable ? (body.requiresPhoto ?? false) : false,
    },
  });

  await logActivity({
    action: "product.updated",
    entityType: "product",
    entityId: product.id,
    entityLabel: product.name,
    userId: user?.id ?? null,
  });

  return NextResponse.json(product);
}

export async function DELETE(request, { params }) {
  const { error, user } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id: parseInt(id) }, select: { name: true } });
  await prisma.product.delete({ where: { id: parseInt(id) } });
  await logActivity({
    action: "product.deleted",
    entityType: "product",
    entityId: parseInt(id),
    entityLabel: product?.name ?? null,
    userId: user?.id ?? null,
  });
  return NextResponse.json({ success: true });
}
