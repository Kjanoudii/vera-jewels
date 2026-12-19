export const dynamic = 'force-dynamic'
import prisma from "@/lib/db";
import Link from "next/link";
import QuotationsManager from "./QuotationsManager";

export default async function QuotationsPage() {
  const quotations = await prisma.quotation.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  return (
    <div className="p-10 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-light text-gray-800">Quotations</h1>
          <p className="text-sm text-gray-400 font-light mt-1">{quotations.length} total</p>
        </div>
        <Link
          href="/admin/quotations/new"
          className="bg-topbar text-white text-xs tracking-widest uppercase px-6 py-2.5 hover:opacity-90 transition-opacity"
        >
          + New Quotation
        </Link>
      </div>
      <QuotationsManager quotations={quotations} />
    </div>
  );
}
