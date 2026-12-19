export const dynamic = 'force-dynamic'
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import prisma from "@/lib/db";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import BespokeForm from "./BespokeForm";

async function getUser() {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) return null;
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    return prisma.user.findUnique({
      where: { id: payload.id },
      select: { id: true, name: true, email: true, phone: true },
    });
  } catch {
    return null;
  }
}

export const metadata = { title: "Bespoke Inquiry — Vera Jewels" };

export default async function BespokePage() {
  const user = await getUser();

  return (
    <>
      <Header />
      <main>
        {/* Hero */}
        <section className="bg-[#f2ede8] py-20 text-center px-4">
          <p className="text-[10px] tracking-[0.4em] uppercase text-text-muted mb-4">
            Made for you
          </p>
          <h1 className="font-serif text-6xl font-thin text-primary leading-tight mb-4"></h1>
          <p className="text-base text-text-muted max-w-lg mx-auto font-light leading-relaxed">
            Tell us your vision. We'll bring it to life - from concept to
            creation, every piece made exclusively for you.
          </p>
        </section>

        <section className="padding py-16 max-w-2xl mx-auto">
          <BespokeForm user={user} />
        </section>
      </main>
      <Footer />
    </>
  );
}
