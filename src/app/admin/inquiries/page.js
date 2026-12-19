export const dynamic = 'force-dynamic'
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

const STATUS_LABELS = {
  new: "New",
  contacted: "Contacted",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

const STATUS_STYLES = {
  new: "bg-blue-50 text-blue-700",
  contacted: "bg-yellow-50 text-yellow-700",
  in_progress: "bg-orange-50 text-orange-700",
  completed: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-500",
};

const BUDGET_LABELS = {
  "500-1000": "500 – 1,000 KD",
  "1000-2000": "1,000 – 2,000 KD",
  "2000+": "2,000+ KD",
};

const TIME_LABELS = {
  morning: "Morning (10am–1pm)",
  afternoon: "Afternoon (1pm–4pm)",
  evening: "Evening (4pm–7pm)",
};

export default async function InquiriesPage() {
  const { error } = await requireAdmin();
  if (error) redirect("/admin");

  const inquiries = await prisma.bespokeInquiry.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="p-10 space-y-6">
      <div>
        <h1 className="text-2xl font-light text-gray-800 mb-1">Bespoke Inquiries</h1>
        <p className="text-sm text-gray-400 font-light">{inquiries.length} inquiry{inquiries.length !== 1 ? "s" : ""}</p>
      </div>

      {inquiries.length === 0 ? (
        <p className="text-sm text-gray-400 py-12 text-center">No inquiries yet.</p>
      ) : (
        <div className="bg-white border border-gray-200 rounded overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-topbar">
                <th className="text-left px-5 py-3 text-xs tracking-widest uppercase text-white/60 font-normal">Customer</th>
                <th className="text-left px-5 py-3 text-xs tracking-widest uppercase text-white/60 font-normal">Budget</th>
                <th className="text-left px-5 py-3 text-xs tracking-widest uppercase text-white/60 font-normal">Call Time</th>
                <th className="text-left px-5 py-3 text-xs tracking-widest uppercase text-white/60 font-normal">Reference</th>
                <th className="text-left px-5 py-3 text-xs tracking-widest uppercase text-white/60 font-normal">Status</th>
                <th className="text-left px-5 py-3 text-xs tracking-widest uppercase text-white/60 font-normal">Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {inquiries.map((inq) => (
                <tr key={inq.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors group">
                  <td className="px-5 py-4">
                    <p className="font-light text-gray-800">{inq.name}</p>
                    <p className="text-xs text-gray-400 font-light mt-0.5">{inq.phone}</p>
                  </td>
                  <td className="px-5 py-4 text-gray-500 font-light text-xs">
                    {BUDGET_LABELS[inq.budget] ?? inq.budget}
                  </td>
                  <td className="px-5 py-4 text-gray-500 font-light text-xs">
                    {TIME_LABELS[inq.preferredTime] ?? inq.preferredTime}
                  </td>
                  <td className="px-5 py-4">
                    {inq.referenceImage ? (
                      <a href={inq.referenceImage} target="_blank" rel="noopener noreferrer" className="text-xs text-topbar font-light hover:underline">
                        View image
                      </a>
                    ) : (
                      <span className="text-xs text-gray-300">-</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-xs px-2 py-0.5 rounded-sm font-light ${STATUS_STYLES[inq.status]}`}>
                      {STATUS_LABELS[inq.status]}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-gray-400 font-light text-xs">
                    {new Date(inq.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link href={`/admin/inquiries/${inq.id}`} className="text-xs text-topbar font-light opacity-0 group-hover:opacity-100 transition-opacity">
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
