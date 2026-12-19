import Link from "next/link";
import ProductCard from "@/components/cards/ProductCard";
import prisma from "@/lib/db";

export default async function NewArrivalsSection() {
  const products = await prisma.product.findMany({ where: { hidden: false }, take: 4, orderBy: { createdAt: "desc" } });

  if (products.length === 0) return null;

  return (
    <section className="py-16 md:py-20 padding bg-[#f5f1eb]">
      <div className="flex items-center justify-between mb-10">
        <h2 className="font-serif text-2xl md:text-3xl tracking-widest uppercase font-light text-black">
          New Arrivals
        </h2>
        <Link href="/shop?filter=new" className="text-xs tracking-widest uppercase text-text-muted hover:text-black transition-colors font-light border-b border-text-muted hover:border-black pb-0.5">
          Shop All
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
