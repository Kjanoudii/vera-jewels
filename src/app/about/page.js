export const dynamic = 'force-dynamic'

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import NewsletterSection from "@/components/sections/NewsletterSection";
import InstagramSection from "@/components/sections/InstagramSection";
import AboutSection from "@/components/sections/AboutSection";
import AboutHero from "./AboutHero";

export const metadata = {
  title: "About Us — Vera Jewels",
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <main>
        <AboutHero />
        <AboutSection />
        <NewsletterSection />
        <InstagramSection />
      </main>
      <Footer />
    </>
  );
}
