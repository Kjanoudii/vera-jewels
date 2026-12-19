export const dynamic = 'force-dynamic'
import prisma from "@/lib/db";
import Link from "next/link";
import InvoicesManager from "./InvoicesManager";

export default async function AdminInvoices() {
  const invoices = await prisma.invoice.findMany({
    include: { items: true, order: { select: { id: true, orderNumber: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="p-10 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-light text-gray-800 mb-1">Invoices</h1>
          <p className="text-sm text-gray-400 font-light">{invoices.length} invoice{invoices.length !== 1 ? "s" : ""}</p>
        </div>
        <Link
          href="/admin/invoices/new"
          className="text-xs tracking-widest uppercase px-5 py-2.5 bg-topbar text-white hover:opacity-90 transition-opacity"
        >
          + New Invoice
        </Link>
      </div>
      <InvoicesManager invoices={invoices} />
    </div>
  );
}
