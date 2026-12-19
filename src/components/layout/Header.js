import Link from "next/link";
import Image from "next/image";
import logo from "@/images/home-page/logo.png";
import AnnouncementBar from "./AnnouncementBar";
import MobileMenu from "@/components/navigation/MobileMenu";
import CartBadge from "./CartBadge";
import SearchOverlay from "./SearchOverlay";
import prisma from "@/lib/db";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";

function PhoneIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" strokeWidth={1.5} />
      <circle cx="12" cy="12" r="4" strokeWidth={1.5} />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
    </svg>
  );
}

function WishlistIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  );
}

function ChevronDown() {
  return (
    <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  );
}

async function getLoggedUser() {
  try {
    const token = (await cookies()).get("auth_token")?.value;
    if (!token) return null;
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    return { name: payload.name ?? payload.email, role: payload.role };
  } catch {
    return null;
  }
}

export default async function Header() {
  const [collections, categories, user] = await Promise.all([
    prisma.collection.findMany({ where: { hiddenFromNav: false }, orderBy: { position: "asc" } }),
    prisma.category.findMany({ where: { hiddenFromNav: false }, orderBy: { position: "asc" } }),
    getLoggedUser(),
  ]);

  return (
    <header className="sticky top-0 z-[999] bg-topbar">
      <AnnouncementBar role={user?.role} />

      <div>
        <div className="padding py-6 relative flex items-center justify-between">
          <nav className="hidden lg:flex items-center gap-10">
            <Link href="/" className="text-[12px] leading-5 tracking-widest uppercase text-white/80 hover:text-white transition-colors">
              Home
            </Link>

            <div className="relative group">
              <Link href="/collections" className="flex items-center text-[12px] leading-5 tracking-widest uppercase text-white/80 hover:text-white transition-colors">
                Collections <ChevronDown />
              </Link>
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-white border border-border-soft shadow-md min-w-45 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-200">
                {collections.map((c) => (
                  <Link key={c.id} href={`/collections/${c.slug}`} className="block px-5 py-2.5 text-[13px] leading-5 tracking-wider uppercase text-text-muted hover:text-black hover:bg-peach transition-colors">
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="relative group">
              <Link href="/categories" className="flex items-center text-[12px] leading-5 tracking-widests uppercase text-white/80 hover:text-white transition-colors">
                Categories <ChevronDown />
              </Link>
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-white border border-border-soft shadow-md min-w-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-200">
                {categories.map((c) => (
                  <Link key={c.id} href={`/categories/${c.slug}`} className="block px-5 py-2.5 text-[13px] leading-5 tracking-wider uppercase text-text-muted hover:text-black hover:bg-peach transition-colors">
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>

            <Link href="/about" className="text-[12px] leading-5 tracking-widests uppercase text-white/80 hover:text-white transition-colors">
              About Us
            </Link>
            <Link href="/contact" className="text-[12px] leading-5 tracking-widests uppercase text-white/80 hover:text-white transition-colors">
              Contact Us
            </Link>
          </nav>

          <Link href="/" className="absolute left-1/2 -translate-x-1/2 hover:opacity-80 transition-opacity shrink-0">
            <Image src={logo} alt="Vera Jewels" width={160} height={100} className="brightness-0 invert" />
          </Link>

          <div className="flex items-center gap-4 text-white/80 shrink-0">
            {process.env.CONTACT_PHONE && (
              <a href={`tel:${process.env.CONTACT_PHONE}`} className="hidden lg:block hover:text-white transition-colors" aria-label="Phone">
                <PhoneIcon />
              </a>
            )}
            <a href="https://instagram.com/vera.jewels" target="_blank" rel="noopener noreferrer" className="hidden lg:block hover:text-white transition-colors" aria-label="Instagram">
              <InstagramIcon />
            </a>
            <SearchOverlay />
            <CartBadge />
            <Link href="/wishlist" className="hover:text-white transition-colors" aria-label="Wishlist">
              <WishlistIcon />
            </Link>
            {user ? (
              <Link
                href={user.role === "admin" || user.role === "employee" ? "/admin" : "/me"}
                className="hidden lg:flex items-center gap-1.5 text-xs tracking-widest uppercase text-white/80 hover:text-white transition-colors"
              >
                <span>{user.name}</span>
              </Link>
            ) : (
              <Link href="/account" className="hidden lg:block text-xs tracking-widest uppercase text-white/80 hover:text-white transition-colors">
                Login
              </Link>
            )}
            <div className="lg:hidden">
              <MobileMenu collections={collections} categories={categories} />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
