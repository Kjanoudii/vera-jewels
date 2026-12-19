"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import img1 from "@/images/hero-image-1.webp";
import img2 from "@/images/hero-image-2.webp";
import img3 from "@/images/hero-image-3.webp";
import dxm2 from "@/images/dxm2.png";
import ring from "@/images/ring.png";
import thirdOne from "@/images/3rd-one.png";

export default function HeroPhotoCluster() {
  const [spread, setSpread] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const s = Math.min(window.scrollY * 0.25, 180);
      setSpread(s);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const jewelRotation = spread * 1.5;

  return (
    <div className="w-2/3 flex relative items-center justify-between pr-12">
      <div>
        <div
          style={{ transform: `rotate(-4deg) translateX(-${spread}px)` }}
          className="bg-[#ede4cf] p-[15px] shadow-[0_20px_60px_rgba(0,0,0,0.3)] w-[360px] min-[1550px]:w-[500px] z-[1] transition-none"
        >
          <Image src={img1} alt="Vera Jewels" width={0} height={0} className="block w-full h-auto" />
          <Image
            src={dxm2}
            alt=""
            width={100}
            height={100}
            className="absolute z-30 drop-shadow-2xl pointer-events-none top-[12%] left-[90%]"
            style={{ transform: `rotate(${-18 + jewelRotation}deg)` }}
          />
        </div>
      </div>

      <div
        style={{ transform: `rotate(-2deg) translateY(${spread * 0.5}px)` }}
        className="bg-[#ede4cf] p-[15px] shadow-[0_20px_60px_rgba(0,0,0,0.3)] min-[1550px]:w-[330px] w-[270px] mt-48 -ml-24 z-[10]"
      >
        <Image src={img2} alt="" width={0} height={0} className="block w-full h-auto" />
        <Image
          src={ring}
          alt=""
          width={100}
          height={88}
          className="absolute z-30 drop-shadow-2xl pointer-events-none top-[-15%] left-[50%]"
          style={{ transform: `rotate(${20 - jewelRotation}deg)` }}
        />
      </div>

      <div
        style={{ transform: `rotate(9deg) translateX(${spread}px)` }}
        className="bg-[#ede4cf] p-[15px] shadow-[0_20px_60px_rgba(0,0,0,0.3)] min-[1550px]:w-[445px] w-[345px] -ml-14 z-[2]"
      >
        <Image src={img3} alt="" width={245} height={245} className="block w-full h-auto" />
        <Image
          src={thirdOne}
          alt=""
          width={100}
          height={80}
          className="absolute z-30 drop-shadow-2xl pointer-events-none"
          style={{ top: "-5%", left: "-5%", transform: `rotate(${-10 + jewelRotation}deg)` }}
        />
      </div>
    </div>
  );
}
