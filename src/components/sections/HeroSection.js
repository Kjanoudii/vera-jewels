import Link from "next/link";
import HeroPhotoCluster from "./HeroPhotoCluster";

export default function HeroSection() {
  return (
    <section className="min-h-screen flex relative overflow-hidden p-[10px] bg-[rgb(44,64,54)] [grid-template-columns:1fr_2fr] py-20">
      <div className="w-1/3 flex flex-col justify-center pl-12 pr-5 py-5 relative z-20">
        <h1 className="font-serif text-[clamp(40px,5.5vw,80px)] text-white leading-[1.3] tracking-[6px] uppercase font-normal m-0">
          Crafting
          <br />
          Dreams
        </h1>
        <Link
          href="/shop"
          className="mt-8 inline-block font-sans text-[15px] text-[rgb(44,64,54)] bg-[rgb(255,250,237)] px-6 py-3 tracking-[5px] uppercase no-underline w-fit"
        >
          Discover More
        </Link>
      </div>

      <HeroPhotoCluster />
    </section>
  );
}
