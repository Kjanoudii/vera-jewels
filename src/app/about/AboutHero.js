"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import img1 from "@/images/about/img-1.webp";
import img2 from "@/images/about/img-2.webp";
import img3 from "@/images/about/img-3.webp";

export default function AboutHero() {
  const [scroll, setScroll] = useState(0);

  useEffect(() => {
    const onScroll = () => setScroll(Math.min(window.scrollY * 0.12, 80));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section className="padding flex  min-h-[60vh] pt-16">
      <div className="flex-1" style={{ transform: `translateX(-${scroll}px)` }}>
        <Image
          src={img1}
          alt="About Vera Jewels"
          width={0}
          height={0}
          sizes="32vw"
          className="w-[90%] h-auto"
          priority
        />
      </div>

      <div
        className="flex-1 flex flex-col"
        style={{ transform: `translateY(-${scroll}px)` }}
      >
        <div className="flex-1 flex items-center justify-center px-8">
          <h1 className="font-serif text-[clamp(40px,4vw,72px)] leading-none uppercase tracking-widest text-black text-center">
            About Us
          </h1>
        </div>
        <div>
          <Image
            src={img2}
            alt="About Vera Jewels"
            width={0}
            height={0}
            sizes="32vw"
            className="w-[90%] h-auto"
          />
        </div>
      </div>

      <div className="flex-1" style={{ transform: `translateX(${scroll}px)` }}>
        <Image
          src={img3}
          alt="About Vera Jewels"
          width={0}
          height={0}
          sizes="32vw"
          className="w-[90%] h-auto"
        />
      </div>
    </section>
  );
}
