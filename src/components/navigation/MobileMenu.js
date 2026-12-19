"use client";

import { useState } from "react";
import Link from "next/link";

export default function MobileMenu({ collections, categories }) {
  const [isOpen, setIsOpen] = useState(false);
  const [openSection, setOpenSection] = useState(null);

  const toggleSection = (section) => {
    setOpenSection(openSection === section ? null : section);
  };

  return (
    <>
      <button onClick={() => setIsOpen(!isOpen)} className="lg:hidden p-2 text-white/80 hover:text-white transition-colors" aria-label="Toggle menu">
        {isOpen ? (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        )}
      </button>

      {isOpen && (
        <div className="lg:hidden absolute top-full left-0 right-0 bg-topbar border-t border-white/20 shadow-md z-999">
          <nav className="px-6 py-4 space-y-1">
            <Link href="/" onClick={() => setIsOpen(false)} className="block py-3 text-xs tracking-widest uppercase text-white/80 hover:text-white border-b border-white/20 transition-colors">
              Home
            </Link>

            <div>
              <button onClick={() => toggleSection("collections")} className="w-full flex items-center justify-between py-3 text-xs tracking-widest uppercase text-white/80 hover:text-white border-b border-white/20 transition-colors">
                Collections
                <svg className={`w-3 h-3 transition-transform ${openSection === "collections" ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {openSection === "collections" && (
                <div className="py-2 pl-4 space-y-2">
                  {collections.map((c) => (
                    <Link key={c.id} href={`/collections/${c.slug}`} onClick={() => setIsOpen(false)} className="block py-1.5 text-xs tracking-wider text-white/60 hover:text-white transition-colors">
                      {c.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div>
              <button onClick={() => toggleSection("categories")} className="w-full flex items-center justify-between py-3 text-xs tracking-widest uppercase text-white/80 hover:text-white border-b border-white/20 transition-colors">
                Categories
                <svg className={`w-3 h-3 transition-transform ${openSection === "categories" ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {openSection === "categories" && (
                <div className="py-2 pl-4 space-y-2">
                  {categories.map((c) => (
                    <Link key={c.id} href={`/categories/${c.slug}`} onClick={() => setIsOpen(false)} className="block py-1.5 text-xs tracking-wider text-white/60 hover:text-white transition-colors">
                      {c.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link href="/about" onClick={() => setIsOpen(false)} className="block py-3 text-xs tracking-widest uppercase text-white/80 hover:text-white border-b border-white/20 transition-colors">
              About Us
            </Link>
            <Link href="/contact" onClick={() => setIsOpen(false)} className="block py-3 text-xs tracking-widest uppercase text-white/80 hover:text-white transition-colors">
              Contact Us
            </Link>
          </nav>
        </div>
      )}
    </>
  );
}
