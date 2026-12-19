import Link from "next/link";
import ProductCard from "@/components/cards/ProductCard";
import prisma from "@/lib/db";

export default async function SignatureRingsSection() {
  const products = await prisma.product.findMany({ where: { categorySlug: "rings", hidden: false }, take: 4, orderBy: { createdAt: "desc" } });

  if (products.length === 0) return null;

  return (
    <section className="py-16 md:py-20 padding">
      <div className="flex items-center justify-between mb-10">
        <h2 className="font-serif text-2xl md:text-3xl tracking-widests uppercase font-light text-black">
          Signature Rings
        </h2>
        <Link href="/categories/rings" className="text-xs tracking-widests uppercase text-text-muted hover:text-black transition-colors font-light border-b border-text-muted hover:border-black pb-0.5">
          Shop Rings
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
