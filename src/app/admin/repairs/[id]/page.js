export const dynamic = 'force-dynamic'

import { notFound } from "next/navigation";
import Link from "next/link";
import prisma from "@/lib/db";
import DeleteRepairButton from "./DeleteRepairButton";
import RepairJobEditor from "./RepairJobEditor";

const STATUS_STYLES = {
  received:     "bg-blue-50 text-blue-700",
  in_repair:    "bg-orange-50 text-orange-700",
  shipped_back: "bg-purple-50 text-purple-700",
  delivered:    "bg-green-50 text-green-700",
  cancelled:    "bg-red-50 text-red-500",
};

const STATUS_LABELS = {
  received:     "Received",
  in_repair:    "In Repair",
  shipped_back: "Shipped Back",
  delivered:    "Delivered",
  cancelled:    "Cancelled",
};

export default async function RepairDetailPage({ params }) {
  const { id } = await params;
  const job = await prisma.repairJob.findUnique({
    where: { id: parseInt(id) },
    include: { order: { include: { items: true } } },
  });
  if (!job) notFound();

  const disclaimerSetting = await prisma.siteSettings.findUnique({ where: { key: "disclaimer" } });

  const labelClass = "text-[10px] tracking-widest uppercase text-gray-400";
  const valueClass = "text-sm font-light text-gray-800 mt-0.5";

  return (
    <div className="p-10 space-y-8">
      <div>
        <Link href="/admin/repairs" className="text-xs text-gray-400 hover:text-gray-700 transition-colors inline-block mb-6">
          &lt; Repair Jobs
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-light text-gray-800">{job.jobNumber}</h1>
            <p className="text-sm text-gray-400 font-light mt-1">
              Created {new Date(job.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={`/api/repairs/${job.id}/invoice`}
              target="_blank"
              className="text-xs px-3 py-1.5 border border-gray-200 text-gray-600 hover:border-topbar hover:text-topbar transition-colors rounded-sm font-light"
            >
              View Invoice →
            </a>
            <DeleteRepairButton jobId={job.id} jobNumber={job.jobNumber} />
            <span className={`text-xs px-3 py-1.5 rounded-sm font-light ${STATUS_STYLES[job.status] ?? "bg-gray-50 text-gray-500"}`}>
              {STATUS_LABELS[job.status] ?? job.status}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white border border-gray-200 rounded p-5">
          <p className={labelClass}>Original Order</p>
          <Link href={`/admin/orders/${job.orderId}`} className="text-sm font-light text-topbar hover:underline mt-0.5 block">
            {job.order.orderNumber}
          </Link>
        </div>
        <div className="bg-white border border-gray-200 rounded p-5">
          <p className={labelClass}>Customer</p>
          <p className={valueClass}>{job.order.customerName}</p>
          {job.order.customerPhone && <p className="text-xs text-gray-400 mt-0.5">{job.order.customerPhone}</p>}
        </div>
      </div>

      <RepairJobEditor job={job} defaultDisclaimer={disclaimerSetting?.value ?? ""} />
    </div>
  );
}
