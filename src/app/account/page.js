export const dynamic = 'force-dynamic'
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AccountForm from "./AccountForm";

export default async function AccountPage() {
  const token = (await cookies()).get("auth_token")?.value;
  let destination = null;
  if (token) {
    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      const { payload } = await jwtVerify(token, secret);
      if (payload.role === "admin" || payload.role === "employee") destination = "/admin";
      else destination = "/me";
    } catch {
      // invalid token - show the login form
    }
  }
  if (destination) redirect(destination);

  return (
    <>
      <Header />
      <main className="min-h-[70vh] flex items-center justify-center padding py-20">
        <AccountForm />
      </main>
      <Footer />
    </>
  );
}
