import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();

  if (!q || q.length < 2) return NextResponse.json([]);

  const products = await prisma.product.findMany({
    where: {
      hidden: false,
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { categoryName: { contains: q, mode: "insensitive" } },
        { collectionName: { contains: q, mode: "insensitive" } },
        { shortDescription: { contains: q, mode: "insensitive" } },
      ],
    },
    select: { id: true, name: true, slug: true, price: true, currency: true, images: true, categoryName: true, priceFrom: true },
    orderBy: { createdAt: "desc" },
    take: 8,
  });

  return NextResponse.json(products);
}
