import Link from "next/link";
import Image from "next/image";
import { mediaUrl } from "@/lib/media";

export default function CollectionStripCard({ collection }) {
  const imgSrc = mediaUrl(collection.image);
  return (
    <Link href={`/collections/${collection.slug}`} className="group relative overflow-hidden bg-[#ede9e3] flex-1 hover:flex-2 transition-all duration-500">
      {imgSrc ? (
        <Image src={imgSrc} alt={collection.name} fill className="object-cover group-hover:scale-105 transition-transform duration-700" sizes="(max-width: 768px) 50vw, 25vw" />
      ) : (
        <div className="w-full h-full bg-[#ede9e3]" />
      )}

      <div className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent" />

      <div className="absolute bottom-6 left-0 right-0 flex justify-center px-2">
        <span className="font-serif text-[22px] leading-7 tracking-[0.15em] uppercase text-white font-normal text-center">
          {collection.name}
        </span>
      </div>
    </Link>
  );
}
