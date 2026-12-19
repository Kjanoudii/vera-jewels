"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { mediaUrl } from "@/lib/media";
import Link from "next/link";
import { useCurrency } from "@/context/CurrencyContext";

function SearchIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

export default function SearchOverlay() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const timerRef = useRef(null);
  const router = useRouter();
  const { fmt } = useCurrency();

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setResults([]);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [close]);

  useEffect(() => {
    clearTimeout(timerRef.current);
    if (query.length < 2) { setResults([]); setLoading(false); return; }
    setLoading(true);
    timerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timerRef.current);
  }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    close();
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <>
      <button onClick={() => setOpen(true)} className="hover:text-white transition-colors" aria-label="Search">
        <SearchIcon />
      </button>

      {open && (
        <div className="fixed inset-0 z-[200] flex flex-col">
          <div className="absolute inset-0 bg-black/40" onClick={close} />

          <div className="relative bg-white w-full shadow-lg">
            <div className="padding py-5 flex items-center gap-4">
              <SearchIcon />
              <form onSubmit={handleSubmit} className="flex-1">
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search jewellery..."
                  className="w-full text-base font-light text-primary placeholder:text-text-muted outline-none bg-transparent"
                />
              </form>
              <button onClick={close} className="text-text-muted hover:text-black transition-colors shrink-0">
                <CloseIcon />
              </button>
            </div>

            {(loading || results.length > 0 || (query.length >= 2 && !loading)) && (
              <div className="border-t border-border-soft padding pb-6 max-h-[60vh] overflow-y-auto">
                {loading && <p className="text-sm font-light text-text-muted py-4">Searching...</p>}
                {!loading && results.length === 0 && query.length >= 2 && (
                  <p className="text-sm font-light text-text-muted py-4">No results for &ldquo;{query}&rdquo;</p>
                )}
                {!loading && results.length > 0 && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
                      {results.map((p) => (
                        <Link key={p.id} href={`/products/${p.slug}`} onClick={close} className="flex gap-3 items-center group">
                          <div className="w-14 h-14 shrink-0 bg-gray-50 overflow-hidden">
                            {p.images?.[0] ? (
                              <Image src={mediaUrl(p.images[0])} alt={p.name} width={56} height={56} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full bg-gray-100" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-light text-primary group-hover:text-topbar transition-colors truncate">{p.name}</p>
                            <p className="text-xs text-text-muted font-light">{p.categoryName}</p>
                            <p className="text-xs font-light text-primary mt-0.5">{p.priceFrom ? "From " : ""}{fmt(p.price)}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                    <button onClick={handleSubmit} className="mt-5 text-xs tracking-[0.2em] uppercase text-text-muted hover:text-black transition-colors font-light">
                      View all results for &ldquo;{query}&rdquo; &rarr;
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
