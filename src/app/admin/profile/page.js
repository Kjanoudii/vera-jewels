export const dynamic = 'force-dynamic'
import { getSessionUser } from "@/lib/auth";
import prisma from "@/lib/db";
import { redirect } from "next/navigation";

export default async function AdminProfilePage() {
  const session = await getSessionUser();
  if (!session) redirect("/account");

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });

  if (!user) redirect("/account");

  const roleLabel = user.role === "admin" ? "Administrator" : "Employee";
  const initials = user.name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="p-10 max-w-lg">
      <h1 className="text-2xl font-light text-gray-800 mb-8">My Profile</h1>

      <div className="bg-white border border-gray-100 p-8 space-y-6">
        {/* Avatar */}
        <div className="flex items-center gap-5">
          <div className="w-14 h-14 rounded-full bg-topbar flex items-center justify-center text-white text-lg font-light tracking-widest">
            {initials}
          </div>
          <div>
            <p className="text-base font-light text-gray-800">{user.name}</p>
            <p className="text-xs text-gray-400 tracking-widest uppercase mt-0.5">{roleLabel}</p>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-6 space-y-4">
          <Row label="Name" value={user.name} />
          <Row label="Email" value={user.email} />
          <Row label="Role" value={roleLabel} />
          <Row label="Member since" value={new Date(user.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} />
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-baseline gap-4">
      <span className="text-xs text-gray-400 tracking-widest uppercase w-28 shrink-0">{label}</span>
      <span className="text-sm font-light text-gray-700">{value}</span>
    </div>
  );
}
