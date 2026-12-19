export const dynamic = 'force-dynamic'

import { Suspense } from "react";
import prisma from "@/lib/db";
import POSTerminal from "./POSTerminal";

async function POSContent() {
  const products = await prisma.product.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true, price: true, currency: true, images: true, categoryName: true, collectionName: true, stock: true, variants: true, addons: true },
  });

  const categories = [...new Set(products.map((p) => p.categoryName).filter(Boolean))].sort();
  const collections = [...new Set(products.map((p) => p.collectionName).filter(Boolean))].sort();

  return <POSTerminal products={products} categories={categories} collections={collections} />;
}

export default function POSPage() {
  return (
    <Suspense>
      <POSContent />
    </Suspense>
  );
}
