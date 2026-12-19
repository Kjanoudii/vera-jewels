export const dynamic = 'force-dynamic'
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/sections/HeroSection";
import FeaturesSection from "@/components/sections/FeaturesSection";
import CollectionsSection from "@/components/sections/CollectionsSection";
import CategoriesSection from "@/components/sections/CategoriesSection";
import NewsletterSection from "@/components/sections/NewsletterSection";
import BespokeSection from "@/components/sections/BespokeSection";
import InstagramSection from "@/components/sections/InstagramSection";

export default async function Home() {
  const token = (await cookies()).get("auth_token")?.value;
  if (token) {
    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      const { payload } = await jwtVerify(token, secret);
      if (payload.role === "admin" || payload.role === "employee")
        redirect("/admin");
    } catch {}
  }
  return (
    <>
      <Header />
      <HeroSection />
      <main>
        <FeaturesSection />
        <CollectionsSection />
        <BespokeSection />
        <CategoriesSection />
        <NewsletterSection />
        <InstagramSection />
      </main>
      <Footer />
    </>
  );
}
