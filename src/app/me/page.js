export const dynamic = 'force-dynamic'
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { redirect } from "next/navigation";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SignOutButton from "./SignOutButton";
import ResendVerificationButton from "./ResendVerificationButton";
import ProfileDetails from "./ProfileDetails";
import prisma from "@/lib/db";
import { fmtKD } from "@/lib/fmt";

async function getUser() {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) return null;
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: {
        id: true, name: true, email: true, role: true, verified: true,
        country: true, governorate: true, area: true, block: true, street: true, house: true, floor: true, apartment: true, addressDetails: true, phone: true, birthday: true,
        orders: { include: { items: true }, orderBy: { createdAt: "desc" } },
      },
    });
    if (!user) return null;

    const emailOrders = await prisma.order.findMany({
      where: { customerEmail: user.email, userId: null },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });

    const allOrders = [...user.orders, ...emailOrders].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    return { ...user, orders: allOrders };
  } catch {
    return null;
  }
}

const STATUS_LABELS = { processing: "Processing", cad: "CAD", shipped: "Shipped", picture_process: "Picture Process", delivered: "Delivered", completed: "Completed", cancelled: "Cancelled" };
const STATUS_STYLES = { processing: "text-orange-700 bg-orange-50", cad: "text-blue-700 bg-blue-50", shipped: "text-purple-700 bg-purple-50", picture_process: "text-pink-700 bg-pink-50", delivered: "text-teal-700 bg-teal-50", completed: "text-green-700 bg-green-50", cancelled: "text-red-500 bg-red-50" };

export default async function MePage({ searchParams }) {
  const user = await getUser();
  if (!user) redirect("/account");

  const { order: newOrderNumber, "check-email": checkEmail, verified: justVerified } = await searchParams ?? {};

  return (
    <>
      <Header />
      <main className="padding py-16 min-h-[70vh]">
          <p className="text-[10px] tracking-[0.4em] uppercase text-cream mb-2">My Account</p>
          <h1 className="font-serif text-4xl font-thin text-primary mb-10">
            Welcome, {user.name}
          </h1>

          {justVerified && (
            <div className="bg-green-50 border border-green-200 px-4 py-3 text-sm font-light text-green-800 mb-6">
              Your email has been verified. You can now place orders.
            </div>
          )}
          {!user.verified && user.role === "customer" && (
            <div className="bg-amber-50 border border-amber-200 px-4 py-3 text-sm font-light text-amber-800 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <span>Please check your inbox and click the verification link to activate your account before placing orders.</span>
              <ResendVerificationButton />
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Left - account details */}
            <div className="space-y-4">
              <ProfileDetails user={user} />
              {user.role === "admin" && (
                <Link
                  href="/admin"
                  className="flex items-center justify-between border border-topbar p-5 hover:bg-topbar hover:text-white transition-colors group"
                >
                  <span className="text-xs tracking-[0.25em] uppercase text-topbar group-hover:text-white">Admin Panel</span>
                  <span className="text-topbar group-hover:text-white">-&gt;</span>
                </Link>
              )}
              <SignOutButton />
            </div>

            {/* Right - orders */}
            <div className="border border-border-soft p-6 space-y-3">
              <h2 className="text-[10px] tracking-[0.3em] uppercase text-text-muted">Orders</h2>
              <div className="h-px bg-border-soft" />
              {newOrderNumber && (
                <div className="bg-green-50 border border-green-200 px-4 py-3 rounded text-sm font-light text-green-800 mb-2">
                  Order <span className="font-normal">{newOrderNumber}</span> placed successfully!
                </div>
              )}
              {user.orders.length === 0 ? (
                <p className="text-sm font-light text-text-muted">No orders yet.</p>
              ) : (
                <div className="space-y-3">
                  {user.orders.map((order) => (
                    <Link key={order.id} href={`/me/orders/${order.id}`} className="block border border-border-soft p-4 space-y-2 hover:border-primary/30 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-light text-primary">{order.orderNumber}</span>
                          {order.source === "pos" && (
                            <span className="text-[10px] tracking-wide uppercase px-1.5 py-0.5 bg-gray-100 text-gray-400 rounded-sm">In-store</span>
                          )}
                        </div>
                        {(order.status === "completed" || order.status === "delivered") && (
                          <span className={`text-xs px-2 py-0.5 rounded-sm font-light ${STATUS_STYLES[order.status]}`}>{STATUS_LABELS[order.status]}</span>
                        )}
                      </div>
                      <p className="text-xs font-light text-text-muted">{order.items.length} item{order.items.length !== 1 ? "s" : ""} · {fmtKD(order.total)} KD</p>
                      <p className="text-xs font-light text-text-muted">{new Date(order.createdAt).toLocaleDateString("en-KW", { day: "numeric", month: "short", year: "numeric" })}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
      </main>
      <Footer />
    </>
  );
}
