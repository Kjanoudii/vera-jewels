import CollectionStripCard from "@/components/cards/CollectionStripCard";
import prisma from "@/lib/db";

export default async function CollectionsSection() {
  const collections = await prisma.collection.findMany({ where: { hiddenFromPage: false }, orderBy: { position: "asc" } });

  if (collections.length === 0) return null;

  return (
    <section className="w-full overflow-hidden">
      <div className="flex h-[75vh]">
        {collections.map((collection) => (
          <CollectionStripCard key={collection.id} collection={collection} />
        ))}
      </div>
    </section>
  );
}
