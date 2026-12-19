export const dynamic = 'force-dynamic'
import prisma from "@/lib/db";
import CollectionsManager from "./CollectionsManager";

export default async function AdminCollections() {
  const collections = await prisma.collection.findMany({ orderBy: { position: "asc" } });
  return (
    <div className="p-10">
      <h1 className="text-2xl font-light text-gray-800 mb-8">Collections</h1>
      <CollectionsManager initial={collections} />
    </div>
  );
}
