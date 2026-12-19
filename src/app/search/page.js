export const dynamic = 'force-dynamic'
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/cards/ProductCard";
import SortSelect from "@/components/shop/SortSelect";
import { getProductsSorted } from "@/lib/shopSort";

export default async function SearchPage({ searchParams }) {
  const { q, sort } = (await searchParams) ?? {};
  const query = q?.trim() ?? "";

  const products = query.length >= 2
    ? await getProductsSorted({
        hidden: false,
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { categoryName: { contains: query, mode: "insensitive" } },
          { collectionName: { contains: query, mode: "insensitive" } },
          { shortDescription: { contains: query, mode: "insensitive" } },
        ],
      }, sort)
    : [];

  return (
    <>
      <Header />
      <main className="padding py-12 min-h-[60vh]">
        <p className="text-[10px] tracking-[0.4em] uppercase text-cream mb-2">Search</p>
        <h1 className="font-serif text-3xl font-thin text-primary mb-1">
          {query ? `Results for "${query}"` : "Search"}
        </h1>

        {products.length > 0 && (
          <div className="flex items-center justify-between mt-3 mb-10">
            <p className="text-sm font-light text-text-muted">
              {products.length} {products.length === 1 ? "item" : "items"} found
            </p>
            <SortSelect current={sort} />
          </div>
        )}

        {products.length === 0 ? (
          <p className="text-sm font-light text-text-muted mt-3">
            {query ? `No jewellery matched "${query}".` : "Enter a search term to find products."}
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
