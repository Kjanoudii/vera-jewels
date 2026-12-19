export const dynamic = 'force-dynamic'

import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import InquiryActions from "./InquiryActions";
import { mediaUrl } from "@/lib/media";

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

const STATUS_LABELS = {
  new: "New",
  contacted: "Contacted",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default async function InquiryDetailPage({ params }) {
  const { error } = await requireAdmin();
  if (error) redirect("/admin");

  const { id } = await params;
  const inquiry = await prisma.bespokeInquiry.findUnique({ where: { id: parseInt(id) } });
  if (!inquiry) notFound();

  return (
    <div className="p-10 max-w-2xl space-y-8">
      <div>
        <Link href="/admin/inquiries" className="text-xs text-gray-400 hover:text-gray-700 transition-colors inline-block mb-6">
          &lt; Back to Inquiries
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-light text-gray-800">{inquiry.name}</h1>
            <p className="text-sm text-gray-400 font-light mt-1">
              Submitted {new Date(inquiry.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>
          <InquiryActions inquiry={inquiry} />
        </div>
      </div>

      {/* Details grid */}
      <div className="bg-white border border-gray-200 rounded p-6 space-y-5">
        <Row label="Status" value={STATUS_LABELS[inquiry.status] ?? inquiry.status} />
        <Row label="Phone" value={inquiry.phone} />
        {inquiry.email && <Row label="Email" value={inquiry.email} />}
        <Row label="Budget" value={BUDGET_LABELS[inquiry.budget] ?? inquiry.budget} />
        {inquiry.bsghColor && <Row label="BSGH Color" value={inquiry.bsghColor} />}
        {inquiry.goldColor && <Row label="Gold Color" value={inquiry.goldColor} />}
        <Row label="Preferred Call Time" value={TIME_LABELS[inquiry.preferredTime] ?? inquiry.preferredTime} />
        {inquiry.notes && <Row label="Notes" value={inquiry.notes} multiline />}
      </div>

      {/* Reference image */}
      {inquiry.referenceImage && (
        <div className="bg-white border border-gray-200 rounded p-6 space-y-3">
          <p className="text-xs tracking-widest uppercase text-gray-400 font-normal">Reference Image</p>
          <div className="max-w-sm bg-gray-50 rounded overflow-hidden">
            <img src={mediaUrl(inquiry.referenceImage)} alt="Reference" className="w-full h-auto object-contain" />
          </div>
          <a
            href={inquiry.referenceImage}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-topbar hover:underline"
          >
            Open full image →
          </a>
        </div>
      )}
    </div>
  );
}

function Row({ label, value, multiline }) {
  return (
    <div className="flex gap-4">
      <p className="text-xs text-gray-400 w-36 shrink-0 pt-0.5">{label}</p>
      <p className={`text-sm font-light text-gray-800 flex-1 ${multiline ? "whitespace-pre-wrap" : ""}`}>{value}</p>
    </div>
  );
}
