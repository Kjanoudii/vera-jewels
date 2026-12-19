"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";

export default function CallbackClient({ paid, orderNumber }) {
  const router = useRouter();
  const { clearCart } = useCart();

  useEffect(() => {
    if (paid) {
      clearCart();
      router.replace(`/me?order=${orderNumber}`);
    } else {
      router.replace("/checkout?error=payment_failed");
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-sm font-light text-gray-400 tracking-widest uppercase">
        {paid ? "Payment confirmed, redirecting..." : "Verifying payment..."}
      </p>
    </div>
  );
}
