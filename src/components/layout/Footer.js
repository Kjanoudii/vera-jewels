import Link from "next/link";
import Image from "next/image";
import logo from "@/images/home-page/logo.png";
import paymentMethods from "@/images/home-page/payment-methods.png";
import prisma from "@/lib/db";

export default async function Footer() {
  const collections = await prisma.collection.findMany({
    where: { hiddenFromNav: false },
    orderBy: { position: "asc" },
    select: { name: true, slug: true },
  });
  return (
    <footer className="bg-topbar mt-auto">
      <div className="padding py-12">
        <div className="border-t border-white/20 pt-12 grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
          <div>
            <h4 className="text-xs tracking-widest uppercase font-medium mb-4 text-white">Navigate</h4>
            <ul className="space-y-2.5">
              {[
                { label: "Home", href: "/" },
                { label: "About Us", href: "/about" },
                { label: "Shop", href: "/shop" },
                { label: "Contact Us", href: "/contact" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-xs text-white/60 tracking-wider uppercase hover:text-white transition-colors font-light">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs tracking-widest uppercase font-medium mb-4 text-white">Collections</h4>
            <ul className="space-y-2.5">
              {collections.map((c) => (
                <li key={c.slug}>
                  <Link href={`/collections/${c.slug}`} className="text-xs text-white/60 tracking-wider uppercase hover:text-white transition-colors font-light">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs tracking-widest uppercase font-medium mb-4 text-white">Contact</h4>
            <ul className="space-y-2.5 pl-0">
              <li>
                <a href="https://instagram.com/vera.jewels" target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-xs text-white/60 tracking-wider uppercase hover:text-white transition-colors font-light">
                  <span className="relative -top-px">@</span>
                  <span>verajewels</span>
                </a>
              </li>
              <li>
                <a href="mailto:hello@verajewels.com" className="text-xs text-white/60 tracking-wider uppercase hover:text-white transition-colors font-light">
                  hello@verajewels.com
                </a>
              </li>
            </ul>
            <Image src={paymentMethods} alt="Payment Methods" height={24} className="h-6 w-auto mt-5 opacity-70" />
          </div>
        </div>

        <div className="border-t border-white/20 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-white/60 font-light tracking-wider">
            &copy; {new Date().getFullYear()} Vera Jewels. All rights reserved.
          </p>
          <a href="https://dsrpt.com.au" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 group">
            <span className="text-xs text-white/60 font-light tracking-wider group-hover:text-white/80 transition-colors">Powered by</span>
            <Image src="/DSRPT_BLACK.avif" alt="DSRPT" width={80} height={18} className="h-5 w-auto opacity-60 mt-0.5 brightness-0 invert group-hover:opacity-80 transition-opacity" unoptimized />
          </a>
        </div>
      </div>
    </footer>
  );
}
