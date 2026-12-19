"use client";

import Image from "next/image";
import { useCurrency } from "@/context/CurrencyContext";
import { mediaUrl } from "@/lib/media";

export default function OrderSummary({ items, total, discount, finalTotal }) {
  const { fmt } = useCurrency();

  return (
    <div className="space-y-6">
      <h2 className="text-[10px] tracking-[0.3em] uppercase text-text-muted">Order Summary</h2>
      <div className="divide-y divide-border-soft border border-border-soft">
        {items.map((item) => (
          <div key={item.productId} className="flex gap-4 p-4">
            <div className="w-16 h-16 relative shrink-0 bg-[#f5f1eb]">
              {item.image && <Image src={mediaUrl(item.image)} alt={item.productName} fill className="object-cover" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-light text-primary truncate">{item.productName}</p>
              <p className="text-xs text-text-muted font-light">Qty: {item.quantity}</p>
            </div>
            <p className="text-sm font-light text-primary shrink-0">{fmt(item.price * item.quantity)}</p>
          </div>
        ))}
        {discount > 0 && (
          <div className="flex justify-between px-4 py-3 border-b border-border-soft">
            <span className="text-xs tracking-widest uppercase text-text-muted">Subtotal</span>
            <span className="text-sm font-light text-primary">{fmt(total)}</span>
          </div>
        )}
        {discount > 0 && (
          <div className="flex justify-between px-4 py-3 border-b border-border-soft">
            <span className="text-xs tracking-widest uppercase text-green-600">Voucher</span>
            <span className="text-sm font-light text-green-600">-{fmt(discount)}</span>
          </div>
        )}
        <div className="flex justify-between p-4">
          <span className="text-xs tracking-widest uppercase text-text-muted">Total</span>
          <span className="text-lg font-light text-primary">{fmt(finalTotal ?? total)}</span>
        </div>
      </div>
    </div>
  );
}
