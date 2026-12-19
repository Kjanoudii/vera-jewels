export const dynamic = 'force-dynamic'
import prisma from "@/lib/db";
import InventoryManager from "./InventoryManager";

export default async function AdminInventory() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, sku: true, stock: true, images: true, categoryName: true, categorySlug: true, variants: true },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { name: true } }),
  ]);

  const rowCount = products.reduce((sum, p) => {
    if (!Array.isArray(p.variants) && Array.isArray(p.variants?.combinations) && p.variants.combinations.length > 0) {
      return sum + p.variants.combinations.length;
    }
    const groups = Array.isArray(p.variants) && p.variants.length > 0 && typeof p.variants[0] === "object" ? p.variants : [];
    const choiceCount = groups.reduce((s, g) => s + (g.choices?.length ?? 0), 0);
    return sum + (choiceCount > 0 ? choiceCount : 1);
  }, 0);

  return (
    <div className="p-10 space-y-6">
      <div>
        <h1 className="text-2xl font-light text-gray-800 mb-1">Inventory</h1>
        <p className="text-sm text-gray-400 font-light">{rowCount} item{rowCount !== 1 ? "s" : ""}</p>
      </div>
      <InventoryManager products={products} categories={categories.map((c) => c.name)} />
    </div>
  );
}
