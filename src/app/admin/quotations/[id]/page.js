export const dynamic = 'force-dynamic'

import prisma from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { fmtKD } from "@/lib/fmt";
import { mediaUrl } from "@/lib/media";
import QuotationActions from "./QuotationActions";

const STATUS_STYLES = {
  draft:     "bg-gray-100 text-gray-600",
  sent:      "bg-blue-50 text-blue-700",
  approved:  "bg-green-50 text-green-700",
  rejected:  "bg-red-50 text-red-500",
  converted: "bg-purple-50 text-purple-700",
};

const STATUS_LABELS = {
  draft:     "Draft",
  sent:      "Sent",
  approved:  "Approved",
  rejected:  "Rejected",
  converted: "Converted",
};

export default async function QuotationDetailPage({ params }) {
  const { id } = await params;
  const quotation = await prisma.quotation.findUnique({
    where: { id: parseInt(id) },
    include: { items: true },
  });
  if (!quotation) notFound();

  const subtotal = quotation.items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <div className="p-10 space-y-8">
      <Link href="/admin/quotations" className="text-sm text-gray-400 hover:text-gray-700 transition-colors">
        &lt; Quotations
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-light text-gray-800">{quotation.quotationNumber}</h1>
          <p className="text-sm text-gray-400 font-light mt-1">
            {new Date(quotation.createdAt).toLocaleDateString("en-KW", { day: "numeric", month: "long", year: "numeric" })}
            {" · "}
            {quotation.customerName}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={`/api/quotations/${quotation.id}/pdf`}
            target="_blank"
            className="text-xs tracking-widest uppercase px-4 py-2 border border-gray-300 text-gray-600 hover:border-gray-500 hover:text-gray-800 transition-colors"
          >
            Download PDF
          </a>
          <span className={`text-xs px-3 py-1.5 rounded-sm font-light ${STATUS_STYLES[quotation.status]}`}>
            {STATUS_LABELS[quotation.status]}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left — items + actions */}
        <div className="lg:col-span-2 space-y-6">
          {/* Items table */}
          <div className="border border-gray-200 rounded overflow-hidden">
            <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
              <h2 className="text-xs tracking-widest uppercase text-gray-400">Items</h2>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left px-5 py-3 text-xs text-gray-400 font-normal tracking-wide">Item</th>
                  <th className="text-center px-4 py-3 text-xs text-gray-400 font-normal tracking-wide w-20">CT.</th>
                  <th className="text-center px-4 py-3 text-xs text-gray-400 font-normal tracking-wide w-20">Weight</th>
                  <th className="text-center px-4 py-3 text-xs text-gray-400 font-normal tracking-wide w-16">Qty</th>
                  <th className="text-right px-5 py-3 text-xs text-gray-400 font-normal tracking-wide w-32">Price</th>
                </tr>
              </thead>
              <tbody>
                {quotation.items.map((item, i) => (
                  <tr key={item.id} className={`border-b border-gray-50 ${i === quotation.items.length - 1 ? "border-0" : ""}`}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {item.imageUrl && (
                          <img src={mediaUrl(item.imageUrl)} alt="" className="w-10 h-10 object-cover rounded border border-gray-100 shrink-0" />
                        )}
                        <div>
                          <p className="font-light text-gray-800">{item.name}</p>
                          {item.description && <p className="text-xs text-gray-400 mt-0.5">{item.description}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center font-light text-gray-600">
                      {item.carats != null ? item.carats : <span className="text-gray-300">-</span>}
                    </td>
                    <td className="px-4 py-4 text-center font-light text-gray-600">
                      {item.weight != null ? `${item.weight}g` : <span className="text-gray-300">-</span>}
                    </td>
                    <td className="px-4 py-4 text-center font-light text-gray-600">{item.quantity}</td>
                    <td className="px-5 py-4 text-right font-light text-gray-800 whitespace-nowrap">
                      {fmtKD(item.price * item.quantity)} KD
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                {quotation.discount > 0 && (
                  <tr className="border-t border-gray-100">
                    <td colSpan={4} className="px-5 py-2.5 text-xs tracking-wide text-gray-400">Subtotal</td>
                    <td className="px-5 py-2.5 text-right font-light text-gray-500">{fmtKD(subtotal)} KD</td>
                  </tr>
                )}
                {quotation.discount > 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-2 text-xs tracking-wide text-gray-400">
                      Discount {quotation.discountType === "percentage" ? `(${quotation.discount}%)` : ""}
                    </td>
                    <td className="px-5 py-2 text-right font-light text-topbar">
                      -{fmtKD(subtotal - quotation.total)} KD
                    </td>
                  </tr>
                )}
                <tr className="border-t border-gray-200 bg-gray-50">
                  <td colSpan={4} className="px-5 py-3 text-xs tracking-widest uppercase text-gray-400">Total</td>
                  <td className="px-5 py-3 text-right font-light text-gray-800">{fmtKD(quotation.total)} KD</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <QuotationActions quotation={quotation} />
        </div>

        {/* Right — customer info */}
        <div className="space-y-5">
          <div className="border border-gray-200 rounded p-5 space-y-3">
            <h2 className="text-xs tracking-widest uppercase text-gray-400">Customer</h2>
            <div className="space-y-1.5 text-sm font-light text-gray-700">
              <p className="font-normal text-gray-800">{quotation.customerName}</p>
              {quotation.customerPhone && <p className="text-gray-500">{quotation.customerPhone}</p>}
              {quotation.customerEmail && <p className="text-gray-500">{quotation.customerEmail}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
