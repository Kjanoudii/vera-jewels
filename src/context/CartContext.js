"use client";

import { createContext, useContext, useState, useEffect, useRef } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("vera_cart");
      if (stored) setItems(JSON.parse(stored));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem("vera_cart", JSON.stringify(items));
  }, [items, hydrated]);

  const initialSyncDone = useRef(false);

  useEffect(() => {
    if (!hydrated) return;
    if (!initialSyncDone.current) {
      initialSyncDone.current = true;
      return;
    }
    if (items.length === 0) {
      fetch("/api/cart/save", { method: "DELETE" }).catch(() => {});
      return;
    }
    const timer = setTimeout(() => {
      fetch("/api/cart/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      }).catch(() => {});
    }, 2000);
    return () => clearTimeout(timer);
  }, [items, hydrated]);

  function addItem(product, quantity = 1, selectedVariants = {}, selectedAddons = {}, isGift = false, giftMessage = "") {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) => i.productId === product.id ? { ...i, quantity: i.quantity + quantity } : i);
      }
      return [...prev, {
        productId: product.id,
        productName: product.name,
        price: product.price,
        currency: product.currency,
        image: product.images?.[0] ?? null,
        quantity,
        selectedVariants,
        selectedAddons,
        isGift,
        giftMessage: isGift ? giftMessage.trim() : "",
      }];
    });
  }

  function updateQty(productId, qty) {
    if (qty < 1) { removeItem(productId); return; }
    setItems((prev) => prev.map((i) => i.productId === productId ? { ...i, quantity: qty } : i));
  }

  function removeItem(productId) {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }

  function clearCart() {
    setItems([]);
    try { localStorage.removeItem("vera_cart"); } catch {}
  }

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, count, total, hydrated, addItem, updateQty, removeItem, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
