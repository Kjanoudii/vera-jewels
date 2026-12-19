import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { extractVariantSkus, checkSkuConflict } from "@/lib/variantSkus";
import { logActivity } from "@/lib/activityLog";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const categorySlug = searchParams.get("categorySlug");
  const collectionSlug = searchParams.get("collectionSlug");
  const customizeType = searchParams.get("customizeType");
  const where = {
    ...(categorySlug ? { categorySlug } : {}),
    ...(collectionSlug ? { collectionSlug } : {}),
    ...(customizeType ? { customizeType, isCustomizable: true } : {}),
  };
  const products = await prisma.product.findMany({ where, orderBy: { createdAt: "desc" } });
  return NextResponse.json(products);
}

export async function POST(request) {
  const { error, user } = await requireAdmin();
  if (error) return error;

  const body = await request.json();

  const conflict = await checkSkuConflict(extractVariantSkus(body.variants));
  if (conflict) return NextResponse.json({ error: conflict }, { status: 409 });

  const slug = body.slug || body.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-");

  const product = await prisma.product.create({
    data: {
      slug,
      name: body.name,
      sku: body.sku || null,
      stock: body.stock !== undefined ? Number(body.stock) : 0,
      price: parseFloat(body.price),
      cost: body.cost != null && body.cost !== "" ? parseFloat(body.cost) : null,
      weight: body.weight != null ? parseFloat(body.weight) : null,
      carats: body.carats != null ? parseFloat(body.carats) : null,
      currency: body.currency || "KD",
      priceFrom: body.priceFrom ?? false,
      badge: body.badge || null,
      collectionName: body.collectionName || null,
      collectionSlug: body.collectionSlug || null,
      categoryName: body.categoryName,
      categorySlug: body.categorySlug,
      images: body.images || [],
      shortDescription: body.shortDescription || "",
      description: body.description || "",
      specs: body.specs || {},
      variants: body.variants || [],
      addons: body.addons || [],
      deliveryTime: body.deliveryTime || "",
      notesLabel: body.notesLabel || null,
      notes: body.notes || null,
      isCustomizable: body.isCustomizable ?? false,
      customizeType: body.isCustomizable ? (body.customizeType || null) : null,
      isEnameled: body.isCustomizable ? (body.isEnameled ?? false) : false,
      requiresPhoto: body.isCustomizable ? (body.requiresPhoto ?? false) : false,
    },
  });

  await logActivity({
    action: "product.created",
    entityType: "product",
    entityId: product.id,
    entityLabel: product.name,
    userId: user?.id ?? null,
  });

  return NextResponse.json(product, { status: 201 });
}
