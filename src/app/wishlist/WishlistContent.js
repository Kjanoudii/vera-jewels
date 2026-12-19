"use client";

import Link from "next/link";
import { useWishlist } from "@/context/WishlistContext";
import ProductCard from "@/components/cards/ProductCard";

export default function WishlistContent() {
  const { items } = useWishlist();

  return (
    <main className="padding py-16 min-h-[60vh]">
      <h1 className="text-2xl font-light tracking-[0.2em] uppercase mb-10">Wishlist</h1>

      {items.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-gray-400 text-sm tracking-wide mb-6">Your wishlist is empty.</p>
          <Link
            href="/collections"
            className="text-xs tracking-widest uppercase underline text-gray-500 hover:text-black transition-colors"
          >
            Browse Collections
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}
