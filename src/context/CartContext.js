"use client";

import { createContext, useContext, useState, useEffect, useRef } from "react";

// Creates the context object. Any component inside <CartProvider> can read from it.
const CartContext = createContext(null);

export function CartProvider({ children }) {
  // The actual list of items in the cart.
  const [items, setItems] = useState([]);

  // Tracks whether we've finished loading the cart from localStorage.
  // Starts false because localStorage isn't available on the server (SSR).
  const [hydrated, setHydrated] = useState(false);

  // Runs once when the component mounts in the browser.
  // Reads the saved cart from localStorage and loads it into state.
  useEffect(() => {
    try {
      const stored = localStorage.getItem("vera_cart");
      if (stored) setItems(JSON.parse(stored));
    } catch {}
    // Mark hydration complete — localStorage has been read.
    setHydrated(true);
  }, []);

  // Runs every time `items` changes.
  // The `hydrated` guard prevents overwriting localStorage with an empty array
  // during the first render (before the load above has run).
  useEffect(() => {
    if (hydrated) localStorage.setItem("vera_cart", JSON.stringify(items));
  }, [items, hydrated]);

  // Tracks whether the initial localStorage restore has already been processed.
  // Without this, the very first run after hydration (the restore) would trigger a server sync.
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

  // Adds a product to the cart.
  // If the product is already in the cart, increments its quantity instead.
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

  // Updates the quantity of a specific item.
  // If the new quantity is less than 1, removes the item entirely.
  function updateQty(productId, qty) {
    if (qty < 1) { removeItem(productId); return; }
    setItems((prev) => prev.map((i) => i.productId === productId ? { ...i, quantity: qty } : i));
  }

  // Removes a single item from the cart by productId.
  function removeItem(productId) {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }

  // Empties the cart completely.
  // Must clear both React state AND localStorage — state alone isn't enough
  // because the save effect would write the empty array back to localStorage,
  // but localStorage.removeItem is needed to fully wipe it.
  function clearCart() {
    setItems([]);
    try { localStorage.removeItem("vera_cart"); } catch {}
  }

  // Derived values calculated from the items array.
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    // Makes all cart state and functions available to any child component via useCart().
    <CartContext.Provider value={{ items, count, total, hydrated, addItem, updateQty, removeItem, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

// Hook that any component calls to access the cart.
// Throws an error if used outside of <CartProvider>.
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
