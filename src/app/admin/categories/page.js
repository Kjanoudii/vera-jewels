export const dynamic = 'force-dynamic'
import prisma from "@/lib/db";
import CategoriesManager from "./CategoriesManager";

export default async function AdminCategories() {
  const categories = await prisma.category.findMany({ orderBy: { position: "asc" } });
  return (
    <div className="p-10">
      <h1 className="text-2xl font-light text-gray-800 mb-8">Categories</h1>
      <CategoriesManager initial={categories} />
    </div>
  );
}
