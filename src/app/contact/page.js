export const dynamic = 'force-dynamic'

import Image from "next/image";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import NewsletterSection from "@/components/sections/NewsletterSection";
import InstagramSection from "@/components/sections/InstagramSection";
import ContactForm from "./ContactForm";
import ContactHero from "./ContactHero";
import formImg from "@/images/contact-us/main-contact.webp";

export default function ContactPage() {
  return (
    <>
      <Header />
      <main>
        <ContactHero />

        <section className="padding grid grid-cols-1 lg:grid-cols-2 mb-20">
          <div className="relative min-h-150">
            <Image
              src={formImg}
              alt="Vera Jewels"
              fill
              className="object-cover object-center"
              sizes="50vw"
            />
          </div>
          <ContactForm />
        </section>

        <NewsletterSection />
        <InstagramSection />
      </main>
      <Footer />
    </>
  );
}
