import AdminSidebar from "./AdminSidebar";
import prisma from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export const metadata = { title: "Admin — Vera Jewels" };

export default async function AdminLayout({ children }) {
  const [unreadMessages, sessionUser] = await Promise.all([
    prisma.contactMessage.count({ where: { read: false } }),
    getSessionUser(),
  ]);

  return (
    <div className="min-h-screen flex bg-[#f5f5f5]">
      <AdminSidebar unreadMessages={unreadMessages} role={sessionUser?.role ?? "admin"} userName={sessionUser?.name ?? ""} />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
