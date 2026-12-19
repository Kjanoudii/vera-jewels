export const dynamic = 'force-dynamic'
import prisma from "@/lib/db";
import RepairsManager from "./RepairsManager";

export default async function RepairsPage() {
  const jobs = await prisma.repairJob.findMany({
    include: { order: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="p-10 space-y-6">
      <div>
        <h1 className="text-2xl font-light text-gray-800 mb-1">Repair Jobs</h1>
        <p className="text-sm text-gray-400 font-light">{jobs.length} job{jobs.length !== 1 ? "s" : ""}</p>
      </div>
      <RepairsManager jobs={jobs} />
    </div>
  );
}
