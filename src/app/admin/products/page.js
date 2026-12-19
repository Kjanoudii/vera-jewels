export const dynamic = 'force-dynamic'
import { Suspense } from "react";
import prisma from "@/lib/db";
import Link from "next/link";
import ProductsTable from "./ProductsTable";

export default async function AdminProducts() {
  const [products, categories, collections] = await Promise.all([
    prisma.product.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { name: true } }),
    prisma.collection.findMany({ orderBy: { name: "asc" }, select: { name: true } }),
  ]);

  return (
    <div className="p-10">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-baseline gap-3">
          <h1 className="text-2xl font-light text-gray-800">Products</h1>
          <span className="text-sm text-gray-400 font-light">{products.length}</span>
        </div>
        <Link href="/admin/products/new" className="bg-topbar text-white text-xs tracking-[0.2em] uppercase px-5 py-2.5 hover:opacity-90 transition-opacity">
          + Add Product
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="text-gray-400 text-sm">No products yet. Add your first one.</p>
      ) : (
        <Suspense fallback={null}>
          <ProductsTable
            products={products}
            allCategories={categories.map((c) => c.name)}
            allCollections={collections.map((c) => c.name)}
          />
        </Suspense>
      )}
    </div>
  );
}
