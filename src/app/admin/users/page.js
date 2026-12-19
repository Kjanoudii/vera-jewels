export const dynamic = 'force-dynamic'
import prisma from "@/lib/db";
import UsersManager from "./UsersManager";
import Link from "next/link";

export default async function AdminUsers() {
  const [admins, employees, users] = await Promise.all([
    prisma.user.findMany({ where: { role: "admin" }, orderBy: { createdAt: "asc" } }),
    prisma.user.findMany({ where: { role: "employee" }, orderBy: { createdAt: "asc" } }),
    prisma.user.findMany({ where: { role: "customer" }, orderBy: { createdAt: "desc" }, select: { id: true, name: true, email: true, phone: true, verified: true } }),
  ]);

  return (
    <div className="p-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-light text-gray-800 mb-1">Customers</h1>
          <p className="text-sm text-gray-400 font-light">{users.length} customer{users.length !== 1 ? "s" : ""} · {employees.length} employee{employees.length !== 1 ? "s" : ""}</p>
        </div>
        <div className="flex items-center gap-3">
          {users.some(u => u.email?.endsWith("@sundar.local")) && (
            <a
              href="/api/admin/export/users?followup=true"
              className="border border-orange-300 text-orange-600 text-xs tracking-[0.2em] uppercase px-5 py-2.5 hover:bg-orange-50 transition-colors"
            >
              Export Follow-up
            </a>
          )}
          <a
            href="/api/admin/export/users"
            className="border border-gray-200 text-gray-600 text-xs tracking-[0.2em] uppercase px-5 py-2.5 hover:border-topbar hover:text-topbar transition-colors"
          >
            Export CSV
          </a>
          <Link href="/admin/users/new" className="bg-topbar text-white text-xs tracking-[0.2em] uppercase px-5 py-2.5 hover:opacity-90 transition-opacity">
            + Create User
          </Link>
        </div>
      </div>
      <UsersManager admins={admins} employees={employees} users={users} />
    </div>
  );
}
