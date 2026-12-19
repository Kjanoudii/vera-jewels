export const dynamic = 'force-dynamic'
import prisma from "@/lib/db";
import Link from "next/link";
import AnalyticsDashboard from "./AnalyticsDashboard";
import { ShoppingCart, LayoutGrid, Layers, Users, Receipt, Banknote } from "lucide-react";
import { fmtKD } from "@/lib/fmt";

function StatCard({ label, value, href, sub, Icon, iconClass }) {
  return (
    <Link href={href} className="group bg-white rounded border border-gray-200 p-6 hover:border-topbar transition-colors block">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs tracking-widest uppercase text-gray-400">{label}</p>
        {Icon && (
          <div className="p-2 rounded-lg bg-gray-50 group-hover:bg-gray-100 transition-colors">
            <Icon size={20} className={iconClass} strokeWidth={1.5} />
          </div>
        )}
      </div>
      <p className="text-4xl font-thin text-topbar mb-1">{value}</p>
      {sub && <p className="text-xs text-gray-400 font-light">{sub}</p>}
    </Link>
  );
}

export default async function AdminDashboard() {
  const [quantitiesSoldAgg, revenueAgg, categoryCount, collectionCount, userCount, orderCount, recentProducts] = await Promise.all([
    prisma.orderItem.aggregate({ _sum: { quantity: true } }),
    prisma.order.aggregate({ _sum: { total: true }, where: { status: { not: "cancelled" } } }),
    prisma.category.count(),
    prisma.collection.count(),
    prisma.user.count({ where: { role: "customer" } }),
    prisma.order.count(),
    prisma.product.findMany({ take: 5, orderBy: { createdAt: "desc" }, select: { id: true, name: true, price: true, currency: true, categoryName: true, createdAt: true } }),
  ]);
  const quantitiesSold = quantitiesSoldAgg._sum.quantity ?? 0;
  const totalRevenue = revenueAgg._sum.total ?? 0;

  return (
    <div className="p-10 space-y-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-light text-gray-800">Dashboard</h1>
        <a
          href="/api/admin/export"
          className="text-xs tracking-widest uppercase border border-gray-200 px-4 py-2.5 text-gray-500 hover:border-topbar hover:text-topbar transition-colors"
        >
          Bulk Export
        </a>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Revenue" value={fmtKD(totalRevenue)} href="/admin/orders" Icon={Banknote} iconClass="text-gray-800" />
        <StatCard label="Quantities Sold" value={quantitiesSold} href="/admin/orders" Icon={ShoppingCart} iconClass="text-gray-800" />
        <StatCard label="Categories" value={categoryCount} href="/admin/categories" Icon={LayoutGrid} iconClass="text-gray-800" />
        <StatCard label="Collections" value={collectionCount} href="/admin/collections" Icon={Layers} iconClass="text-gray-800" />
        <StatCard label="Registered Customers" value={userCount} href="/admin/users" Icon={Users} iconClass="text-gray-800" />
        <StatCard label="Transactions" value={orderCount} href="/admin/orders" Icon={Receipt} iconClass="text-gray-800" />
      </div>

      {/* Analytics */}
      <AnalyticsDashboard />

      {/* Recent products */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs tracking-widest uppercase text-gray-400">Recently Added</h2>
          <Link href="/admin/products" className="text-xs text-topbar hover:underline">View all</Link>
        </div>
        <div className="bg-white border border-gray-200 rounded overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-topbar">
                <th className="text-left px-5 py-3 text-xs tracking-widest uppercase text-white/60 font-normal">Product</th>
                <th className="text-left px-5 py-3 text-xs tracking-widest uppercase text-white/60 font-normal">Category</th>
                <th className="text-left px-5 py-3 text-xs tracking-widest uppercase text-white/60 font-normal">Price</th>
                <th className="text-left px-5 py-3 text-xs tracking-widest uppercase text-white/60 font-normal">Added</th>
              </tr>
            </thead>
            <tbody>
              {recentProducts.map((p) => (
                <tr key={p.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4">
                    <Link href={`/admin/products/${p.id}/edit`} className="text-gray-800 font-light hover:text-topbar transition-colors">
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-5 py-4 text-gray-500 font-light">{p.categoryName ?? "-"}</td>
                  <td className="px-5 py-4 text-gray-700 font-light">
                    {p.price.toLocaleString("en-KW", { minimumFractionDigits: 3 })} {p.currency}
                  </td>
                  <td className="px-5 py-4 text-gray-400 font-light text-xs">
                    {new Date(p.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                </tr>
              ))}
              {recentProducts.length === 0 && (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-sm text-gray-400">No products yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
