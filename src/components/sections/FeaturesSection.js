import FeatureCard from "@/components/cards/FeatureCard";
import { features } from "@/lib/data";

export default function FeaturesSection() {
  return (
    <section className="bg-white padding">
      <div className="border-y border-border-soft py-14 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-3">
          {features.map((feature) => (
            <FeatureCard key={feature.id} feature={feature} />
          ))}
        </div>
      </div>
    </section>
  );
}
