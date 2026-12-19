"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "./navItems";

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex-1 px-4 py-6 space-y-0.5">
      {NAV.map(({ label, href, exact, icon }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 px-3 py-2.5 text-sm font-light rounded transition-colors ${
              active
                ? "bg-white/15 text-white"
                : "text-white/60 hover:text-white hover:bg-white/10"
            }`}
          >
            {icon}
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
