export const dynamic = "force-dynamic";
import prisma from "@/lib/db";
import ActivityLogManager from "./ActivityLogManager";

export default async function ActivityLogPage() {
  const logs = await prisma.activityLog.findMany({
    orderBy: { id: "desc" },
    take: 50,
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  return (
    <div className="p-10 space-y-8">
      <div>
        <h1 className="text-2xl font-light text-gray-800 mb-1">Activity Log</h1>
        <p className="text-sm text-gray-400 font-light">Recent actions across the store</p>
      </div>
      <ActivityLogManager initialLogs={logs} />
    </div>
  );
}
