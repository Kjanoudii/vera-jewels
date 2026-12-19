import Image from "next/image";
import logo from "@/images/home-page/logo.png";
import img1 from "@/images/instagram/1.webp";
import img2 from "@/images/instagram/2.webp";
import img3 from "@/images/instagram/3.jpg";
import img4 from "@/images/instagram/4.jpg";
import img5 from "@/images/instagram/5.jpg";

const IG_URL = "https://instagram.com/vera.jewels";

const POSTS = [
  { img: img1, type: "carousel", url: IG_URL },
  { img: img2, type: "reel", url: IG_URL },
  { img: img3, type: "reel", url: IG_URL },
  { img: img4, type: "post", url: IG_URL },
  { img: img5, type: "post", url: IG_URL },
];

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="white" className="w-12 h-12 drop-shadow-lg">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function CarouselIcon() {
  return (
    <svg viewBox="0 0 48 48" fill="white" className="w-6 h-6 drop-shadow">
      <path d="M34.8 29.7V11c0-2.9-2.3-5.2-5.2-5.2H11c-2.9 0-5.2 2.3-5.2 5.2v18.7c0 2.9 2.3 5.2 5.2 5.2h18.7c2.8-.1 5.1-2.4 5.1-5.2zM42.2 13v19.3c0 2.5-2 4.5-4.5 4.5V13h4.5z" />
    </svg>
  );
}

export default function InstagramSection() {
  return (
    <section className="bg-topbar pt-60 pb-20">
      <div className="flex justify-center mb-16 px-8">
        <Image src={logo} alt="Vera Jewels" width={0} height={0} sizes="65vw" className="w-[65%] max-w-3xl h-auto brightness-0 invert" />
      </div>

      <div className="flex justify-center gap-3 px-8">
        {POSTS.map(({ img, type, url }, i) => (
          <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="relative w-72 h-72 shrink-0 overflow-hidden group">
            <Image
              src={img}
              alt={`Vera Jewels ${i + 1}`}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-700"
              sizes="288px"
            />
            {type === "carousel" && (
              <div className="absolute top-2 right-2 z-10"><CarouselIcon /></div>
            )}
            {type === "reel" && (
              <div className="absolute inset-0 flex items-center justify-center z-10"><PlayIcon /></div>
            )}
          </a>
        ))}
      </div>
    </section>
  );
}
