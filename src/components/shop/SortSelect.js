"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

const OPTIONS = [
  { value: "default", label: "Default sorting" },
  { value: "latest",  label: "Sort by latest" },
  { value: "price_asc",  label: "Sort by price: low to high" },
  { value: "price_desc", label: "Sort by price: high to low" },
];

export default function SortSelect({ current }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const ref = useRef();

  const active = OPTIONS.find((o) => o.value === (current ?? "default")) ?? OPTIONS[0];

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function select(value) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "default") params.delete("sort");
    else params.set("sort", value);
    router.push(`${pathname}?${params.toString()}`);
    setOpen(false);
  }

  return (
    <div ref={ref} className="relative inline-block">
      <button type="button" onClick={() => setOpen((v) => !v)} className="flex items-center gap-2 text-base font-normal text-text-muted pl-3 pr-2.5 py-1.5 bg-white outline-none">
        <span>{active.label}</span>
        <svg className={`w-3.5 h-3.5 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 z-50 bg-white border border-gray-100 shadow-sm min-w-full">
          {OPTIONS.map((o) => (
            <button key={o.value} type="button" onClick={() => select(o.value)} className={`block w-full text-left px-4 py-2.5 text-sm transition-colors ${o.value === active.value ? "text-topbar bg-gray-50" : "text-text-muted hover:bg-gray-50 hover:text-gray-800"}`}>
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
