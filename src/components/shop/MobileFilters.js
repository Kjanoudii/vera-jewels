"use client";
import { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

const fmt = (n) => Number(n).toLocaleString("en-KW", { minimumFractionDigits: 3, maximumFractionDigits: 3 });

export default function MobileFilters({
  priceMin, priceMax, currentMax, currentSort,
  categories, collections,
  activeCategory, activeCollection,
  basePath,
}) {
  const [open, setOpen] = useState(false);
  const [priceValue, setPriceValue] = useState(currentMax != null ? currentMax : priceMax);
  const [sort, setSort] = useState(currentSort ?? "default");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function applyAll() {
    const params = new URLSearchParams(searchParams.toString());
    if (priceValue >= priceMax) params.delete("maxPrice");
    else params.set("maxPrice", priceValue);
    if (sort === "default") params.delete("sort");
    else params.set("sort", sort);
    router.push(`${pathname}?${params.toString()}`);
    setOpen(false);
  }

  function clearAll() {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("maxPrice");
    params.delete("sort");
    router.push(`${pathname}?${params.toString()}`);
    setPriceValue(priceMax);
    setSort("default");
    setOpen(false);
  }

  const hasActiveFilters = currentMax != null || (currentSort && currentSort !== "default");

  return (
    <>
      <button onClick={() => setOpen(true)} className="lg:hidden flex items-center gap-2 border border-border-soft px-4 py-2 text-sm font-light text-primary">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 4h18M7 10h10M11 16h2" />
        </svg>
        Filters
        {hasActiveFilters && <span className="w-1.5 h-1.5 rounded-full bg-topbar" />}
      </button>

      {open && <div className="fixed inset-0 z-40 bg-black/40" onClick={() => setOpen(false)} />}

      <div className={`fixed inset-y-0 left-0 z-50 w-72 bg-white flex flex-col transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-6 py-5 border-b border-border-soft">
          <span className="text-sm tracking-[0.2em] uppercase font-light text-primary">Filters</span>
          <button onClick={() => setOpen(false)} className="text-text-muted hover:text-primary transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
          <div>
            <h3 className="text-[13px] tracking-[0.15em] uppercase font-normal text-primary mb-3">Sort by</h3>
            <div className="h-px bg-border-soft mb-4" />
            <div className="space-y-2">
              {[
                { value: "default", label: "Default sorting" },
                { value: "latest", label: "Sort by latest" },
                { value: "price_asc", label: "Price: low to high" },
                { value: "price_desc", label: "Price: high to low" },
              ].map((opt) => (
                <label key={opt.value} className="flex items-center gap-3 cursor-pointer">
                  <input type="radio" name="mobile-sort" value={opt.value} checked={sort === opt.value} onChange={() => setSort(opt.value)} className="accent-topbar" />
                  <span className="text-sm font-light text-primary">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {priceMin != null && priceMax != null && priceMin !== priceMax && (
            <div>
              <h3 className="text-[13px] tracking-[0.15em] uppercase font-normal text-primary mb-3">Filter by price</h3>
              <div className="h-px bg-border-soft mb-4" />
              <input type="range" min={Math.floor(priceMin)} max={Math.ceil(priceMax)} value={priceValue} onChange={(e) => setPriceValue(Number(e.target.value))} className="w-full accent-topbar" />
              <p className="text-sm font-light text-text-muted mt-2">{fmt(priceMin)} KD &mdash; {fmt(priceValue)} KD</p>
            </div>
          )}

          {categories?.length > 0 && (
            <div>
              <h3 className="text-[13px] tracking-[0.15em] uppercase font-normal text-primary mb-3">Categories</h3>
              <div className="h-px bg-border-soft mb-4" />
              <ul className="space-y-2">
                {basePath === "/shop" && (
                  <li>
                    <a href="/shop" onClick={() => setOpen(false)} className={`text-sm font-light transition-colors ${!activeCategory && !activeCollection ? "text-black font-normal" : "text-text-muted"}`}>
                      All
                    </a>
                  </li>
                )}
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <a href={basePath === "/shop" ? `/shop?category=${cat.slug}` : `/categories/${cat.slug}`} onClick={() => setOpen(false)} className={`text-sm font-light transition-colors ${cat.slug === activeCategory ? "text-black font-normal" : "text-text-muted"}`}>
                      {cat.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {collections?.length > 0 && (
            <div>
              <h3 className="text-[13px] tracking-[0.15em] uppercase font-normal text-primary mb-3">Collection</h3>
              <div className="h-px bg-border-soft mb-4" />
              <ul className="space-y-2">
                {collections.map((col) => (
                  <li key={col.id}>
                    <a href={basePath === "/shop" ? `/shop?collection=${col.slug}` : `/collections/${col.slug}`} onClick={() => setOpen(false)} className={`text-sm font-light transition-colors ${col.slug === activeCollection ? "text-black font-normal" : "text-text-muted"}`}>
                      {col.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="px-6 py-5 border-t border-border-soft flex gap-3">
          <button onClick={clearAll} className="flex-1 border border-border-soft text-sm font-light text-text-muted py-3 hover:border-primary hover:text-primary transition-colors">
            Clear
          </button>
          <button onClick={applyAll} className="flex-1 bg-topbar text-white text-sm font-light py-3 hover:opacity-90 transition-opacity">
            Apply
          </button>
        </div>
      </div>
    </>
  );
}
