import Image from "next/image";
import Link from "next/link";
import CtaBannner from "@/images/CTA-2.png";

export default function BespokeSection() {
  return (
    <section className="relative overflow-hidden min-h-96 flex items-center justify-center mt-20">
      <Image src={CtaBannner} alt="Bespoke Jewelry" fill className="object-cover object-center" sizes="100vw" />
      <div className="absolute inset-0 bg-black/60" />
      <div className="relative z-10 text-center text-white padding max-w-2xl mx-auto py-20">
        <p className="text-[10px] tracking-[0.4em] uppercase text-white/70 mb-4">
          Made for you
        </p>
        <h2 className="font-serif text-5xl md:text-6xl font-thin leading-tight mb-5">
          Vera X You
        </h2>
        <p className="text-base font-light leading-relaxed text-white/80 mb-8 max-w-md mx-auto">
          Have a design in mind? Tell us your vision and we&apos;ll craft a piece made exclusively for you.
        </p>
        <Link
          href="/bespoke"
          className="inline-block border border-white text-white text-xs tracking-[0.3em] uppercase px-8 py-3.5 hover:bg-white hover:text-primary transition-colors"
        >
          Start Your Inquiry
        </Link>
      </div>
    </section>
  );
}
