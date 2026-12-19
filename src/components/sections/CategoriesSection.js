import CategoryCard from "@/components/cards/CategoryCard";
import prisma from "@/lib/db";

export default async function CategoriesSection() {
  const categories = await prisma.category.findMany({ orderBy: { position: "asc" }, take: 4 });

  if (categories.length === 0) return null;

  return (
    <section className="py-16 md:py-20 padding">
      <div className="text-center mb-10">
        <h2 className="font-sans text-2xl leading-7.75 font-normal text-primary tracking-[0.3em] uppercase">
          Shop By Category
        </h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {categories.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>
    </section>
  );
}
