"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import img1 from "@/images/contact-us/1.webp";
import img2 from "@/images/contact-us/2.webp";
import img3 from "@/images/contact-us/3.webp";
import img4 from "@/images/contact-us/4.webp";

export default function ContactHero() {
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const onScroll = () => setOffset(Math.min(window.scrollY * 0.2, 70));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const spread = Math.max(0, 70 - offset);

  return (
    <section className="flex items-center justify-center py-16 px-8 gap-8 overflow-hidden">
      <div className="flex items-end gap-3 shrink-0">
        <div className="w-40 self-start shadow-md" style={{ transform: `translateX(-${spread * 1.5}px)` }}>
          <Image src={img1} alt="" width={0} height={0} sizes="200px" className="w-full h-auto" />
        </div>
        <div className="w-38.75 mt-16 shadow-md" style={{ transform: `translateX(-${spread * 0.5}px)` }}>
          <Image src={img2} alt="" width={0} height={0} sizes="155px" className="w-full h-auto" />
        </div>
      </div>

      <div className="text-center max-w-xl px-4 shrink-0">
        <p className="font-sans font-light text-sm tracking-[0.3em] uppercase text-[rgb(198,198,197)] mb-5">
          Connect With Elegance
        </p>
        <h1 className="font-serif text-[clamp(48px,6vw,96px)] leading-none font-normal text-primary mb-6">
          Get in Touch
        </h1>
        <p className="font-sans text-base leading-6 text-text-muted max-w-md mx-auto mb-10">
          Feel free to reach out to us. Whether you have inquiries about our
          stunning collections, or need assistance with customization, our
          dedicated team is here to help.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-text-muted">
          <a href="https://instagram.com/vera.jewels" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-black transition-colors">
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" strokeWidth={1.5} />
              <circle cx="12" cy="12" r="4" strokeWidth={1.5} />
              <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
            </svg>
            vera.jewels
          </a>
          {process.env.CONTACT_PHONE && (
            <a href={`tel:${process.env.CONTACT_PHONE}`} className="flex items-center gap-2 hover:text-black transition-colors">
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              {process.env.CONTACT_PHONE}
            </a>
          )}
          <a href="mailto:hello@verajewels.com" className="flex items-center gap-2 hover:text-black transition-colors">
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            hello@verajewels.com
          </a>
        </div>
      </div>

      <div className="flex items-end gap-3 shrink-0">
        <div className="w-38.75 mt-16 shadow-md" style={{ transform: `translateX(${spread * 0.5}px)` }}>
          <Image src={img3} alt="" width={0} height={0} sizes="155px" className="w-full h-auto" />
        </div>
        <div className="w-40 self-start shadow-md" style={{ transform: `translateX(${spread * 1.5}px)` }}>
          <Image src={img4} alt="" width={0} height={0} sizes="200px" className="w-full h-auto" />
        </div>
      </div>
    </section>
  );
}
