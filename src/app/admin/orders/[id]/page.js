export const dynamic = 'force-dynamic'

import prisma from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import OrderActions from "./OrderActions";
import OrderItemsEditor from "./OrderItemsEditor";

const STATUS_STYLES = {
  processing:      "bg-orange-50 text-orange-700",
  cad:       "bg-blue-50 text-blue-700",
  shipped:         "bg-purple-50 text-purple-700",
  picture_process: "bg-pink-50 text-pink-700",
  delivered:       "bg-teal-50 text-teal-700",
  completed:       "bg-green-50 text-green-700",
  cancelled:       "bg-red-50 text-red-500",
};

const PAYMENT_LABELS = {
  payment_link:  "Payment Link",
  wire_transfer: "Wire Transfer",
  knet:          "KNET",
  visa:          "VISA",
  mastercard:    "Mastercard",

};

const STATUS_LABELS = {
  processing:  "Processing",
  cad:       "CAD",
  shipped:         "Shipped",
  picture_process: "Picture Process",
  delivered:       "Delivered",
  completed:       "Completed",
  cancelled:       "Cancelled",
};

function AddressBlock({ address }) {
  if (!address) return null;

  // WC-imported format: addressLine/city/postcode/country or details-only
  if (address.addressLine || address.details || (address.city && !address.governorate)) {
    const lines = address.details
      ? address.details.split(", ")
      : [
          address.addressLine,
          [address.city, address.postcode].filter(Boolean).join(", "),
          address.country,
        ].filter(Boolean);
    return (
      <div className="space-y-1 text-sm font-light text-gray-600">
        {lines.map((line, i) => <p key={i}>{line}</p>)}
      </div>
    );
  }

  // Structured format: governorate, area, block, street, house, floor, apartment, details
  const lines = [
    address.governorate,
    address.area,
    [address.block && `Block ${address.block}`, address.street && `Street ${address.street}`].filter(Boolean).join(", "),
    address.house && `House/Building: ${address.house}`,
    address.floor && `Floor: ${address.floor}`,
    address.apartment && `Apartment: ${address.apartment}`,
    address.details,
  ].filter(Boolean);

  return (
    <div className="space-y-1 text-sm font-light text-gray-600">
      {lines.map((line, i) => <p key={i}>{line}</p>)}
    </div>
  );
}

export default async function AdminOrderDetail({ params }) {
  const { id } = await params;
  const [order, disclaimerSetting] = await Promise.all([
    prisma.order.findUnique({ where: { id: parseInt(id) }, include: { items: true, user: { select: { email: true, phone: true } } } }),
    prisma.siteSettings.findUnique({ where: { key: "disclaimer" } }),
  ]);
  if (!order) notFound();
  const defaultDisclaimer = disclaimerSetting?.value ?? "";

  return (
    <div className="p-10 space-y-8">
      <Link href="/admin/orders" className="text-sm text-gray-400 hover:text-gray-700 transition-colors">
        &lt; Orders
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-light text-gray-800">{order.orderNumber}</h1>
          <p className="text-sm text-gray-400 font-light mt-1">
            {new Date(order.createdAt).toLocaleDateString("en-KW", {
              day: "numeric", month: "long", year: "numeric",
            })}
            {" · "}
            {order.source === "pos" ? "In-store (POS)" : order.source === "website" ? "Website" : "Online"}
            {order.paymentMethod && ` · ${PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}`}
            {!order.paymentMethod && order.paymentId && " · Payment Link"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={`/admin/repairs/new?orderId=${order.id}`}
            className="text-xs tracking-widest uppercase px-4 py-2 border border-gray-300 text-gray-600 hover:border-topbar hover:text-topbar transition-colors"
          >
            + Repair Job
          </Link>
          <a
            href={`/api/orders/${order.id}/invoice`}
            target="_blank"
            className="text-xs tracking-widest uppercase px-4 py-2 border border-gray-300 text-gray-600 hover:border-gray-500 hover:text-gray-800 transition-colors"
          >
            Invoice PDF
          </a>
          <span className={`text-xs px-3 py-1.5 rounded-sm font-light ${STATUS_STYLES[order.status]}`}>
            {STATUS_LABELS[order.status]}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left — items + update form */}
        <div className="lg:col-span-2 space-y-6">
          <OrderItemsEditor orderId={order.id} initialItems={order.items} priceEdited={order.priceEdited} orderTotal={order.total} />

          <OrderActions order={order} defaultDisclaimer={defaultDisclaimer} />
        </div>

        {/* Right — customer info */}
        <div className="space-y-5">
          <div className="border border-gray-200 rounded p-5 space-y-3">
            <h2 className="text-xs tracking-widest uppercase text-gray-400">Customer</h2>
            <div className="space-y-1 text-sm font-light text-gray-700">
              <p className="font-normal text-gray-800">{order.customerName}</p>
              {(() => { const e = order.user?.email || (order.customerEmail?.endsWith("@sundar.local") ? null : order.customerEmail); return e ? <p className="text-gray-500">{e}</p> : null; })()}
              {(order.user?.phone || order.customerPhone) && <p className="text-gray-500">{order.user?.phone || order.customerPhone}</p>}
            </div>
          </div>

          {order.deliveryAddress && (
            <div className="border border-gray-200 rounded p-5 space-y-3">
              <h2 className="text-xs tracking-widest uppercase text-gray-400">Delivery Address</h2>
              <AddressBlock address={order.deliveryAddress} />
            </div>
          )}

          {order.giftMessage && (
            <div className="border border-pink-100 rounded p-5 space-y-3 bg-pink-50">
              <h2 className="text-xs tracking-widest uppercase text-pink-400">Gift Message</h2>
              <p className="text-sm font-light text-gray-700 whitespace-pre-wrap">{order.giftMessage}</p>
            </div>
          )}

          {order.paymentId && (
            <div className="border border-gray-200 rounded p-5 space-y-3">
              <h2 className="text-xs tracking-widest uppercase text-gray-400">Payment ID</h2>
              <p className="text-xs font-light text-gray-500 break-all">{order.paymentId}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
