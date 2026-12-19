"use client";
import { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

const fmt = (n) => Number(n).toLocaleString("en-KW", { minimumFractionDigits: 3, maximumFractionDigits: 3 });

export default function PriceFilter({ min, max, currentMax }) {
  const [value, setValue] = useState(currentMax != null ? currentMax : max);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function apply() {
    const params = new URLSearchParams(searchParams.toString());
    if (value >= max) params.delete("maxPrice");
    else params.set("maxPrice", value);
    router.push(`${pathname}?${params.toString()}`);
  }

  if (min == null || max == null || min === max) return null;

  return (
    <div>
      <h3 className="text-[22px] leading-6 font-normal text-primary mb-4">Filter by price</h3>
      <div className="h-px bg-border-soft w-full mb-4" />
      <input type="range" min={Math.floor(min)} max={Math.ceil(max)} value={value} onChange={(e) => setValue(Number(e.target.value))} className="w-full accent-topbar" />
      <div className="mt-2 mb-4">
        <span className="text-base text-text-muted font-normal">Price: {fmt(min)} KD &mdash; {fmt(value)} KD</span>
      </div>
      <button onClick={apply} className="bg-topbar text-white text-[10px] tracking-[0.2em] uppercase px-5 py-2 font-light hover:opacity-90 transition-opacity">
        Filter
      </button>
    </div>
  );
}
