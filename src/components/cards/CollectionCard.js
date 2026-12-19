import Link from "next/link";
import Image from "next/image";

export default function CollectionCard({ collection }) {
  return (
    <Link href={`/collections/${collection.slug}`} className="group block relative overflow-hidden aspect-square bg-[#ede9e3]">
      {collection.image ? (
        <Image src={collection.image} alt={collection.name} fill className="object-cover group-hover:scale-110 transition-transform duration-700" sizes="(max-width: 768px) 50vw, 33vw" />
      ) : (
        <div className="w-full h-full bg-[#ede9e3] group-hover:bg-[#e5dfd7] transition-colors duration-500" />
      )}

      <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors duration-300" />

      <div className="absolute inset-0 flex items-end justify-center pb-5">
        <span className="font-serif text-[26px] leading-8.5 tracking-[0.15em] uppercase text-white font-normal drop-shadow-sm">
          {collection.name}
        </span>
      </div>
    </Link>
  );
}
