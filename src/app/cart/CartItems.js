"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { mediaUrl } from "@/lib/media";
import { useCurrency } from "@/context/CurrencyContext";

export default function CartItems() {
  const { items, count, total, updateQty, removeItem } = useCart();
  const { fmt } = useCurrency();

  return (
    <main className="padding py-16 min-h-[70vh]">
      <p className="text-[10px] tracking-[0.4em] uppercase text-cream mb-2">Your Bag</p>
      <h1 className="font-serif text-4xl font-thin text-primary mb-10">Shopping Cart</h1>

      {items.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-base font-light text-text-muted mb-8">Your cart is empty.</p>
          <Link href="/" className="bg-topbar text-white text-xs tracking-[0.25em] uppercase px-8 py-3.5 hover:opacity-90 transition-opacity">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-0 divide-y divide-border-soft">
            {items.map((item) => (
              <div key={item.productId} className="flex gap-6 py-6">
                <div className="w-24 h-24 relative shrink-0 bg-[#f5f1eb]">
                  {item.image ? (
                    <Image src={mediaUrl(item.image)} alt={item.productName} fill className="object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <svg className="w-8 h-8 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-light text-primary text-base mb-1">{item.productName}</p>
                  {Object.entries(item.selectedVariants ?? {}).map(([k, v]) => v && (
                    <p key={k} className="text-xs font-light text-text-muted">{k}: {v}</p>
                  ))}
                  {Object.entries(item.selectedAddons ?? {}).map(([k, v]) => v && (
                    <p key={k} className="text-xs font-light text-text-muted">{k}: {v}</p>
                  ))}
                  {item.isGift && <p className="text-xs font-light text-cream mt-1">Gift</p>}
                  <p className="text-sm font-light text-text-muted mt-2">{fmt(item.price)}</p>

                  <div className="flex items-center gap-4 mt-4">
                    <div className="flex items-center border border-border-soft">
                      <button onClick={() => updateQty(item.productId, item.quantity - 1)} className="w-8 h-8 text-text-muted hover:text-black transition-colors text-lg leading-none">-</button>
                      <span className="w-8 text-center text-sm font-light">{item.quantity}</span>
                      <button onClick={() => updateQty(item.productId, item.quantity + 1)} className="w-8 h-8 text-text-muted hover:text-black transition-colors text-lg leading-none">+</button>
                    </div>
                    <button onClick={() => removeItem(item.productId)} className="text-xs font-light text-text-muted hover:text-red-500 transition-colors underline">
                      Remove
                    </button>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-light text-primary">{fmt(item.price * item.quantity)}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-6">
            <div className="border border-border-soft p-6 space-y-4">
              <h2 className="text-[10px] tracking-[0.3em] uppercase text-text-muted">Order Summary</h2>
              <div className="h-px bg-border-soft" />
              <div className="flex justify-between text-sm font-light text-text-muted">
                <span>{count} item{count !== 1 ? "s" : ""}</span>
                <span>{fmt(total)}</span>
              </div>
              <div className="h-px bg-border-soft" />
              <div className="flex justify-between font-light text-primary">
                <span className="text-sm">Total</span>
                <span className="text-lg">{fmt(total)}</span>
              </div>
              <Link
                href="/checkout"
                className="block w-full bg-topbar text-white text-xs tracking-[0.25em] uppercase py-4 text-center hover:opacity-90 transition-opacity"
              >
                Proceed to Checkout
              </Link>
              <Link href="/" className="block text-center text-xs font-light text-text-muted hover:text-black transition-colors underline">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
