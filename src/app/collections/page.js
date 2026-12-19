export const dynamic = 'force-dynamic'
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CollectionCard from "@/components/cards/CollectionCard";
import NewsletterSection from "@/components/sections/NewsletterSection";
import InstagramSection from "@/components/sections/InstagramSection";
import prisma from "@/lib/db";

export const metadata = { title: "Collections — Vera Jewels" };

export default async function CollectionsPage() {
  const collections = await prisma.collection.findMany({ where: { hiddenFromPage: false }, orderBy: { position: "asc" } });

  return (
    <>
      <Header />
      <main>
        <section className="padding py-8">
          {collections.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {collections.map((collection) => (
                <CollectionCard key={collection.id} collection={collection} />
              ))}
            </div>
          ) : (
            <p className="text-sm font-light text-text-muted py-20 text-center">No collections yet.</p>
          )}
        </section>

        <NewsletterSection />
        <InstagramSection />
      </main>
      <Footer />
    </>
  );
}
