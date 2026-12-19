export const dynamic = 'force-dynamic'
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CheckoutForm from "./CheckoutForm";

async function getUser() {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) return null;
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    return prisma.user.findUnique({
      where: { id: payload.id },
      select: { id: true, name: true, email: true, country: true, governorate: true, area: true, block: true, street: true, house: true, floor: true, apartment: true, addressDetails: true, phone: true },
    });
  } catch {
    return null;
  }
}

export default async function CheckoutPage() {
  const user = await getUser();
  if (!user) redirect("/account");

  return (
    <>
      <Header />
      <main className="padding py-16 min-h-[70vh]">
        <p className="text-[10px] tracking-[0.4em] uppercase text-cream mb-2">Almost there</p>
        <h1 className="font-serif text-4xl font-thin text-primary mb-10">Checkout</h1>
        <CheckoutForm user={user} />
      </main>
      <Footer />
    </>
  );
}
