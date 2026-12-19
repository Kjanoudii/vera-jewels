export const dynamic = 'force-dynamic'

import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default function Unauthorized() {
  return (
    <>
      <Header />
      <main className="min-h-[70vh] flex flex-col items-center justify-center text-center padding py-24">
        <p className="text-[10px] tracking-[0.4em] uppercase text-cream mb-4">Error 401</p>
        <h1 className="font-serif text-6xl lg:text-8xl font-thin text-primary mb-6">Unauthorized</h1>
        <p className="text-base font-light text-text-muted max-w-sm mb-10">
          This area is restricted to administrators only.
        </p>
        <Link
          href="/"
          className="bg-topbar text-white text-xs tracking-[0.25em] uppercase px-8 py-3 hover:opacity-90 transition-opacity"
        >
          Back to Home
        </Link>
      </main>
      <Footer />
    </>
  );
}
