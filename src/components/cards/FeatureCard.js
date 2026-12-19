import Image from "next/image";
import giftIcon from "@/images/home-page/hero-img_files/icons/gift-icon.png";
import diamondIcon from "@/images/home-page/hero-img_files/icons/diamond-icon.png";
import heartIcon from "@/images/home-page/hero-img_files/icons/heart-icon.png";

const iconMap = {
  gift: giftIcon,
  craft: diamondIcon,
  customize: heartIcon,
};

export default function FeatureCard({ feature }) {
  const icon = iconMap[feature.icon] || giftIcon;

  return (
    <div className="flex flex-col items-center text-center py-8">
      <div className="mb-4">
        <Image src={icon} alt={feature.title} width={60} height={60} />
      </div>
      <h3 className="font-serif text-[19px] leading-[23px] font-normal mb-3 text-black tracking-widest uppercase">
        {feature.title}
      </h3>
      <p className="font-sans text-[16px] leading-[24px] text-[rgb(51,51,51)] font-normal whitespace-pre-line">
        {feature.description}
      </p>
    </div>
  );
}
