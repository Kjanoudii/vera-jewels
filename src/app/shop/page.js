export const dynamic = 'force-dynamic'
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/cards/ProductCard";
import PriceFilter from "@/components/shop/PriceFilter";
import SortSelect from "@/components/shop/SortSelect";
import Link from "next/link";
import prisma from "@/lib/db";
import { getProductsSorted } from "@/lib/shopSort";

export const metadata = { title: "Shop — Vera Jewels" };

export default async function ShopPage({ searchParams }) {
  const { category, collection, sort, maxPrice } = (await searchParams) ?? {};

  const baseWhere = {
    hidden: false,
    ...(category && { categorySlug: category }),
    ...(collection && { collectionSlug: collection }),
  };

  const filteredWhere = { ...baseWhere, ...(maxPrice && { price: { lte: parseFloat(maxPrice) } }) };

  const [priceRange, products, categories, collections] = await Promise.all([
    prisma.product.aggregate({ where: baseWhere, _min: { price: true }, _max: { price: true } }),
    getProductsSorted(filteredWhere, sort),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.collection.findMany({ orderBy: { name: "asc" } }),
  ]);

  const priceMin = priceRange._min.price ?? 0;
  const priceMax = priceRange._max.price ?? 0;

  const activeCategory = categories.find((c) => c.slug === category);
  const activeCollection = collections.find((c) => c.slug === collection);
  const title =
    activeCategory?.name ??
    activeCollection?.name ??
    "All Jewellery";

  return (
    <>
      <Header />
      <main>
        <div className="padding py-10">
          <div className="flex gap-10 items-start">

            <aside className="hidden lg:block w-56 shrink-0 space-y-8">
              <PriceFilter
                min={priceMin}
                max={priceMax}
                currentMax={maxPrice ? parseFloat(maxPrice) : null}
              />

              <div>
                <h3 className="text-[22px] leading-6 font-normal text-primary mb-4">Categories</h3>
                <div className="h-px bg-border-soft w-full mb-3" />
                <ul className="space-y-2">
                  <li>
                    <Link
                      href="/shop"
                      className={`text-base font-normal transition-colors ${!category && !collection ? "text-black" : "text-text-muted hover:text-black"}`}
                    >
                      All
                    </Link>
                  </li>
                  {categories.map((cat) => (
                    <li key={cat.id}>
                      <Link
                        href={`/shop?category=${cat.slug}`}
                        className={`text-base font-normal transition-colors ${cat.slug === category ? "text-black" : "text-text-muted hover:text-black"}`}
                      >
                        {cat.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-[22px] leading-6 font-normal text-primary mb-4">Collection</h3>
                <div className="h-px bg-border-soft w-full mb-3" />
                <ul className="space-y-2">
                  {collections.map((col) => (
                    <li key={col.id}>
                      <Link
                        href={`/shop?collection=${col.slug}`}
                        className={`text-base font-normal transition-colors ${col.slug === collection ? "text-black" : "text-text-muted hover:text-black"}`}
                      >
                        {col.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h1 className="font-serif text-3xl font-thin text-primary">{title}</h1>
                  <p className="text-sm font-light text-text-muted mt-1">
                    {products.length} result{products.length !== 1 ? "s" : ""}
                  </p>
                </div>
                <SortSelect current={sort} />
              </div>

              {products.length > 0 ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-8">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <p className="text-base font-normal text-text-muted py-20 text-center">
                  No products found.
                </p>
              )}
            </div>

          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
