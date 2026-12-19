export const dynamic = 'force-dynamic'

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WishlistContent from "./WishlistContent";

export const metadata = { title: "Wishlist — Vera Jewels" };

export default function WishlistPage() {
  return (
    <>
      <Header />
      <WishlistContent />
      <Footer />
    </>
  );
}
