import Image from "next/image";
import Link from "next/link";
import aboutImg from "@/images/about-img.webp";

export default function AboutSection() {
  return (
    <section className="flex flex-col lg:flex-row lg:justify-center pt-36 pb-24 px-24 lg:px-32 gap-14">
      <div className="flex-1">
        <Image src={aboutImg} alt="Vera Jewels story" className="w-full h-auto" width={0} height={0} />
      </div>

      <div className="flex-1 flex flex-col justify-between py-16 lg:py-0">
        <p className="text-[11px] min-[1920px]:text-[14px] tracking-[0.3em] uppercase text-[#b8895a]">
          Timeless Stories of Elegance and Passion
        </p>

        <h2 className="font-serif text-[clamp(36px,4vw,58px)] min-[1920px]:text-[clamp(58px,4vw,80px)] leading-[1.1] font-normal text-black">
          Where the passion
          <br />
          first ignited.
        </h2>

        <div className="space-y-5 font-sans text-[16px] min-[1920px]:text-[19px] leading-6 min-[1920px]:leading-7 text-[#7a7a7a] max-w-lg min-[1920px]:max-w-xl">
          <p>
            Born from a lifelong love of fine craftsmanship, Vera Jewels was founded
            on the belief that jewelry is more than adornment. Each piece is a
            conversation between maker and wearer, a small and enduring object that
            carries meaning across time.
          </p>
          <p>
            Our collections are designed with intention. We work in 18K gold, hand-select
            every stone, and finish each piece to the same standard we would hold for
            ourselves. Nothing leaves our atelier until it is exactly right.
          </p>
          <p>
            &ldquo;Vera&rdquo; is Latin for truth. We hold that truth in every design:
            honest materials, honest craftsmanship, and pieces that tell a true story
            to whoever wears them.
          </p>
        </div>

        <Link
          href="/collections"
          className="inline-block bg-topbar text-white text-[11px] min-[1920px]:text-[13px] tracking-[0.3em] uppercase px-8 py-4 w-fit hover:opacity-90 transition-opacity"
        >
          Browse Collections
        </Link>
      </div>
    </section>
  );
}
