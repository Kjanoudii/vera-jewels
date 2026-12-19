export const dynamic = 'force-dynamic'
import prisma from "@/lib/db";
import VouchersManager from "./VouchersManager";

export default async function AdminVouchers() {
  const vouchers = await prisma.voucher.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="p-10 space-y-8">
      <div>
        <h1 className="text-2xl font-light text-gray-800 mb-1">Vouchers</h1>
        <p className="text-xs text-gray-400">{vouchers.filter((v) => !v.usedAt).length} active</p>
      </div>
      <VouchersManager initial={vouchers} />
    </div>
  );
}
