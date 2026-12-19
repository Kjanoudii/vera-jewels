export const dynamic = 'force-dynamic'

import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import prisma from "@/lib/db";
import { fmtKD } from "@/lib/fmt";

const STATUS_LABELS = {
  processing:      "Processing",
  cad:             "CAD",
  shipped:         "Shipped",
  picture_process: "Picture Process",
  delivered:       "Delivered",
  completed:       "Completed",
  cancelled:       "Cancelled",
};

const STATUS_STYLES = {
  processing:      "text-orange-700 bg-orange-50",
  cad:             "text-blue-700 bg-blue-50",
  shipped:         "text-purple-700 bg-purple-50",
  picture_process: "text-pink-700 bg-pink-50",
  delivered:       "text-teal-700 bg-teal-50",
  completed:       "text-green-700 bg-green-50",
  cancelled:       "text-red-500 bg-red-50",
};

async function getOrderForUser(orderId) {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) return null;
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    const user = await prisma.user.findUnique({ where: { id: payload.id }, select: { email: true } });
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order) return null;
    const ownsOrder = order.userId === payload.id || (order.customerEmail && order.customerEmail === user?.email);
    if (!ownsOrder) return null;
    return order;
  } catch {
    return null;
  }
}

function AddressBlock({ address }) {
  const lines = [
    address.governorate,
    address.area,
    [address.block && `Block ${address.block}`, address.street && `Street ${address.street}`].filter(Boolean).join(", "),
    address.house && `House/Building: ${address.house}`,
    address.floor && `Floor: ${address.floor}`,
    address.apartment && `Apartment: ${address.apartment}`,
  ].filter(Boolean);

  return (
    <div className="space-y-1 text-sm font-light text-text-muted">
      {lines.map((line, i) => <p key={i}>{line}</p>)}
    </div>
  );
}

export default async function CustomerOrderDetail({ params }) {
  const { id } = await params;
  const parsedId = parseInt(id);
  if (isNaN(parsedId)) notFound();

  const order = await getOrderForUser(parsedId);
  if (!order) redirect("/me");

  return (
    <>
      <Header />
      <main className="padding py-16 min-h-[70vh]">
        <div className="max-w-2xl mx-auto">
          <Link href="/me" className="text-sm font-light text-text-muted hover:text-primary transition-colors">
            &lt; My Account
          </Link>

          <div className="mt-6 flex items-start justify-between">
            <div>
              <p className="text-[10px] tracking-[0.4em] uppercase text-cream mb-2">Order</p>
              <h1 className="font-serif text-3xl font-thin text-primary">{order.orderNumber}</h1>
              <p className="text-sm font-light text-text-muted mt-1">
                {new Date(order.createdAt).toLocaleDateString("en-KW", {
                  day: "numeric", month: "long", year: "numeric",
                })}
              </p>
            </div>
            <span className={`text-xs px-3 py-1.5 rounded-sm font-light ${STATUS_STYLES[order.status]}`}>
              {STATUS_LABELS[order.status]}
            </span>
          </div>

          {/* Items */}
          <div className="mt-8 border border-border-soft">
            <div className="px-5 py-3 border-b border-border-soft">
              <h2 className="text-[10px] tracking-[0.3em] uppercase text-text-muted">Items</h2>
            </div>
            {order.items.map((item) => (
              <div key={item.id} className="px-5 py-4 border-b border-border-soft last:border-0 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-light text-primary">{item.productName}</p>
                  <p className="text-xs font-light text-text-muted">Qty: {item.quantity}</p>
                </div>
                <p className="text-sm font-light text-primary whitespace-nowrap">
                  {fmtKD(item.price * item.quantity)} KD
                </p>
              </div>
            ))}
            <div className="px-5 py-4 bg-gray-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <p className="text-xs tracking-widest uppercase text-text-muted">Total</p>
                {order.priceEdited && (
                  <span className="text-[10px] tracking-wide uppercase px-1.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-sm">Custom Price</span>
                )}
              </div>
              <p className="text-sm font-light text-primary">{fmtKD(order.total)} KD</p>
            </div>
          </div>

          {/* Delivery address */}
          {order.deliveryAddress && (
            <div className="mt-6 border border-border-soft p-5 space-y-3">
              <h2 className="text-[10px] tracking-[0.3em] uppercase text-text-muted">Delivery Address</h2>
              <AddressBlock address={order.deliveryAddress} />
            </div>
          )}

          {/* Notes */}
          {order.notes && (
            <div className="mt-6 border border-border-soft p-5 space-y-3">
              <h2 className="text-[10px] tracking-[0.3em] uppercase text-text-muted">Notes</h2>
              <p className="text-sm font-light text-text-muted">{order.notes}</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
