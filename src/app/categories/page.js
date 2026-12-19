export const dynamic = 'force-dynamic'
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CategoryCard from "@/components/cards/CategoryCard";
import NewsletterSection from "@/components/sections/NewsletterSection";
import InstagramSection from "@/components/sections/InstagramSection";
import prisma from "@/lib/db";

export const metadata = { title: "Categories — Vera Jewels" };

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({ where: { hiddenFromPage: false }, orderBy: { position: "asc" } });

  return (
    <>
      <Header />
      <main>
        <section className="padding py-8">
          {categories.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {categories.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          ) : (
            <p className="text-sm font-light text-text-muted py-20 text-center">No categories yet.</p>
          )}
        </section>

        <NewsletterSection />
        <InstagramSection />
      </main>
      <Footer />
    </>
  );
}
