"use client";

import { useState } from "react";
import Link from "next/link";
import { useWishlist } from "@/context/WishlistContext";
import { useCurrency } from "@/context/CurrencyContext";
import { mediaUrl } from "@/lib/media";

function HeartIcon({ filled }) {
  return (
    <svg className="w-4 h-4" fill={filled ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  );
}

export default function ProductCard({ product }) {
  const { isWishlisted, toggle } = useWishlist();
  const { fmt } = useCurrency();
  const wishlisted = isWishlisted(product.id);
  const [hovered, setHovered] = useState(false);
  const hasSecondary = !!product.images?.[1];

  return (
    <div className="relative" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <Link href={`/products/${product.slug}`} className="block relative overflow-hidden bg-[#f5f1eb] aspect-square">
        {product.images?.[0] ? (
          <>
            <img src={mediaUrl(product.images[0])} alt={product.name} className="w-full h-full object-cover" />
            {hasSecondary && (
              <img
                src={mediaUrl(product.images[1])}
                alt=""
                className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000"
                style={{ opacity: hovered ? 1 : 0 }}
              />
            )}
          </>
        ) : (
          <div className="w-full h-full bg-[#ede9e3] flex items-center justify-center">
            <svg className="w-12 h-12 text-[#c5b8a8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}

        {product.badge && (
          <span className="absolute top-3 left-3 bg-black text-white text-[9px] tracking-widest uppercase rounded-full w-12 h-12 flex items-center justify-center text-center font-light leading-tight">
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={(e) => { e.preventDefault(); toggle(product); }}
          className="absolute top-3 right-3 p-1.5 bg-white/80 hover:bg-white transition-all duration-200"
          style={{ opacity: wishlisted || hovered ? 1 : 0, color: wishlisted ? "#f87171" : "#4b5563" }}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <HeartIcon filled={wishlisted} />
        </button>
      </Link>

      <div className="mt-3 space-y-1">
        <p className="text-[11px] tracking-widest uppercase text-text-muted font-light">{product.collectionName}</p>
        <Link href={`/products/${product.slug}`} className="block text-sm font-light tracking-wide text-gray-900 hover:text-black">
          {product.name}
        </Link>
        <p className="text-sm font-light tracking-wide text-gray-700">
          {product.priceFrom ? "From " : ""}{fmt(product.price)}
        </p>
      </div>
    </div>
  );
}
