export const dynamic = 'force-dynamic'

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CartItems from "./CartItems";

export default function CartPage() {
  return (
    <>
      <Header />
      <CartItems />
      <Footer />
    </>
  );
}
