"use client";

import { useState, useEffect } from "react";
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  Banknote, ShoppingBag, TrendingUp, Package,
  UserPlus, RefreshCw, Boxes, AlertTriangle, PackageX,
  Truck, XCircle, Ticket, Tag, Trophy, TrendingDown,
} from "lucide-react";

const PERIODS = [
  { label: "2D", days: 2 },
  { label: "7D", days: 7 },
  { label: "30D", days: 30 },
  { label: "90D", days: 90 },
  { label: "1Y", days: 365 },
];

function fmtKD(n) {
  const [int, dec] = Number(n).toFixed(3).split(".");
  return `KD ${int.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${dec}`;
}
function fmtPct(n) { return `${Number(n).toFixed(1)}%`; }
function fmtNum(n) { return Number(n).toLocaleString(); }
function fmtUnits(n) { return `${Number(n).toLocaleString()} items`; }

function Sparkline({ data, color, days }) {
  if (!data || data.length < 2) return <div className="h-16 mt-3" />;
  const now = new Date();
  const chartData = data.map((v, i) => {
    const d = new Date(now.getTime() - (data.length - 1 - i) * 86400000);
    return { v, label: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) };
  });
  return (
    <div className="mt-3 -mx-1">
      <ResponsiveContainer width="100%" height={58}>
        <LineChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <XAxis
            dataKey="label"
            tick={{ fontSize: 9, fill: "#9ca3af" }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <YAxis hide />
          <Line
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={1.5}
            dot={false}
            activeDot={{ r: 3, strokeWidth: 0 }}
          />
          <Tooltip
            contentStyle={{ fontSize: 11, padding: "3px 8px", border: "1px solid #e5e7eb", borderRadius: 4, color: "#374151" }}
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              const v = payload[0].value;
              const display = typeof v === "number" && v % 1 !== 0 ? v.toFixed(3) : v;
              return (
                <div style={{ fontSize: 11, padding: "3px 8px", border: "1px solid #e5e7eb", borderRadius: 4, background: "#fff", color: "#374151" }}>
                  {label} - {display}
                </div>
              );
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function MetricCard({ label, value, prior, sparkline, format, invertTrend = false, Icon, iconClass = "text-gray-400", color = "#94a3b8", large = false }) {
  const pct = prior > 0 ? ((value - prior) / prior) * 100 : null;
  const isGood = pct === null ? true : invertTrend ? pct <= 0 : pct >= 0;
  const trendColor = pct === null ? "" : isGood ? "text-green-600" : "text-red-500";
  const sparkColor = (pct !== null && pct < 0) ? "#ef4444" : color;

  return (
    <div className="bg-white border border-gray-200 rounded p-5 flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <p className={`font-light text-gray-400 ${large ? "text-sm tracking-wide" : "text-xs"}`}>{label}</p>
        {Icon && (
          <div className={`rounded-lg bg-gray-50 ${large ? "p-2" : "p-1.5"}`}>
            <Icon size={large ? 20 : 16} className={iconClass} strokeWidth={1.5} />
          </div>
        )}
      </div>
      <p className="text-3xl font-light text-gray-900 mb-1">{format(value)}</p>
      {pct !== null ? (
        <p className={`text-xs font-light ${trendColor}`}>
          {isGood ? "^" : "v"} {Math.abs(pct).toFixed(1)}% vs prior period
        </p>
      ) : (
        <div className="h-4" />
      )}
      {sparkline && <Sparkline data={sparkline} color={sparkColor} days={sparkline.length} />}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-white border border-gray-200 rounded p-5 animate-pulse">
      <div className="h-3 bg-gray-100 rounded w-24 mb-4" />
      <div className="h-8 bg-gray-100 rounded w-32 mb-2" />
      <div className="h-3 bg-gray-100 rounded w-20 mb-3" />
      <div className="h-10 bg-gray-100 rounded mt-3" />
    </div>
  );
}

const rankColors = ["text-amber-400", "text-gray-400", "text-orange-400"];

function ProductList({ title, items, Icon, iconClass }) {
  return (
    <div className="bg-white border border-gray-200 rounded p-5">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-gray-400 font-light">{title}</p>
        {Icon && (
          <div className="p-1.5 rounded-lg bg-gray-50">
            <Icon size={16} className={iconClass} strokeWidth={1.5} />
          </div>
        )}
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-gray-300 font-light">No sales in this period</p>
      ) : (
        <ol className="space-y-3">
          {items.map((item, i) => (
            <li key={item.name} className="flex items-center gap-3">
              <span className={`text-xs font-light w-4 shrink-0 ${rankColors[i] ?? "text-gray-300"}`}>{i + 1}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-light text-gray-800 truncate">{item.name}</p>
              </div>
              <span className="text-xs text-gray-500 font-light shrink-0">{item.qty} {item.qty === 1 ? "item" : "items"}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function Section({ title, children, gridClass }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <p className="text-[10px] tracking-widest uppercase text-gray-400 shrink-0">{title}</p>
        <div className="flex-1 border-t border-gray-100" />
      </div>
      <div className={`grid gap-4 ${gridClass}`}>{children}</div>
    </div>
  );
}

export default function AnalyticsDashboard() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [productsExpanded, setProductsExpanded] = useState(true);

  useEffect(() => {
    setLoading(true);
    setData(null);
    fetch(`/api/admin/analytics?days=${days}`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [days]);

  const skeletons = (n) => Array(n).fill(0).map((_, i) => <SkeletonCard key={i} />);

  return (
    <div className="space-y-8">
      {/* Period selector */}
      <div className="flex items-center gap-1">
        {PERIODS.map(p => (
          <button
            key={p.days}
            onClick={() => setDays(p.days)}
            className={`px-3 py-1.5 text-xs tracking-widest uppercase border transition-colors ${
              days === p.days
                ? "bg-topbar text-white border-topbar"
                : "bg-white text-gray-500 border-gray-200 hover:border-topbar hover:text-topbar"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="space-y-8">

        {/* Sales */}
        <Section title="Sales" gridClass="grid-cols-2 lg:grid-cols-4">
          {loading || !data ? skeletons(4) : <>
            <MetricCard large Icon={Banknote} iconClass="text-gray-800" color="#10b981" label="Revenue" value={data.sales.revenue.current} prior={data.sales.revenue.prior} sparkline={data.sales.revenue.sparkline} format={fmtKD} />
            <MetricCard large Icon={ShoppingBag} iconClass="text-gray-800" color="#60a5fa" label="Orders" value={data.sales.orders.current} prior={data.sales.orders.prior} sparkline={data.sales.orders.sparkline} format={fmtNum} />
            <MetricCard large Icon={TrendingUp} iconClass="text-gray-800" color="#a78bfa" label="Avg Order Value" value={data.sales.aov.current} prior={data.sales.aov.prior} sparkline={data.sales.aov.sparkline} format={fmtKD} />
            <MetricCard large Icon={Package} iconClass="text-gray-800" color="#fb923c" label="Units Sold" value={data.sales.unitsSold.current} prior={data.sales.unitsSold.prior} sparkline={data.sales.unitsSold.sparkline} format={fmtNum} />
          </>}
        </Section>

        {/* Customers */}
        <Section title="Customers" gridClass="grid-cols-2 lg:grid-cols-4">
          {loading || !data ? skeletons(2) : <>
            <MetricCard large Icon={UserPlus} iconClass="text-gray-800" color="#818cf8" label="New Customers" value={data.customers.new.current} sparkline={data.customers.new.sparkline} format={fmtNum} />
            <MetricCard large Icon={RefreshCw} iconClass="text-gray-800" color="#c084fc" label="Returning Customers" value={data.customers.returning.current} format={fmtNum} />
          </>}
        </Section>

        {/* Products */}
        <Section title="Products" gridClass="grid-cols-1 lg:grid-cols-2">
          {loading || !data ? skeletons(2) : <>
            <ProductList title="Most Selling" items={data.products.top} Icon={Trophy} iconClass="text-gray-800" />
            <ProductList title="Least Selling" items={data.products.bottom} Icon={TrendingDown} iconClass="text-gray-800" />
          </>}
        </Section>

        {/* Best Sellers by Category */}
        <Section title="Best Sellers by Category" gridClass="grid-cols-2 lg:grid-cols-4">
          {loading || !data ? skeletons(2) : data.products.byCategory.length === 0 ? (
            <p className="text-sm text-gray-300 font-light col-span-4">No data for this period</p>
          ) : data.products.byCategory.map((item, i) => (
            <div key={item.name} className="bg-white border border-gray-200 rounded p-4 flex items-center gap-3">
              <span className={`text-lg font-light w-6 shrink-0 ${rankColors[i] ?? "text-gray-300"}`}>{i + 1}</span>
              <div className="min-w-0">
                <p className="text-sm font-light text-gray-800 truncate">{item.name}</p>
                <p className="text-xs text-gray-400 font-light">{item.qty} {item.qty === 1 ? "item" : "items"}</p>
              </div>
            </div>
          ))}
        </Section>

        {/* Best Sellers by Product */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <p className="text-[10px] tracking-widest uppercase text-gray-400 shrink-0">Best Sellers by Product</p>
            <div className="flex-1 border-t border-gray-100" />
            <button onClick={() => setProductsExpanded(p => !p)} className="text-[10px] tracking-widest uppercase text-gray-400 hover:text-gray-700 transition-colors shrink-0">
              {productsExpanded ? "Minimize" : "Expand"}
            </button>
          </div>
          <div className="grid gap-4 grid-cols-1">
          {loading || !data ? skeletons(1) : (
            <div className="bg-white border border-gray-200 rounded overflow-hidden">
              {data.products.all.length === 0 ? (
                <p className="p-5 text-sm text-gray-300 font-light">No sales in this period</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      <th className="px-5 py-3 text-left text-[10px] tracking-widest uppercase text-gray-400 font-normal w-8">#</th>
                      <th className="px-5 py-3 text-left text-[10px] tracking-widest uppercase text-gray-400 font-normal">Product</th>
                      <th className="px-5 py-3 text-right text-[10px] tracking-widest uppercase text-gray-400 font-normal">Units Sold</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(productsExpanded ? data.products.all : data.products.all.slice(0, 5)).map((item, i) => (
                      <tr key={item.name} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                        <td className={`px-5 py-3 text-xs font-light ${rankColors[i] ?? "text-gray-300"}`}>{i + 1}</td>
                        <td className="px-5 py-3 text-sm font-light text-gray-800">{item.name}</td>
                        <td className="px-5 py-3 text-sm font-light text-gray-500 text-right">{item.qty}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
          </div>
        </div>

        {/* Inventory */}
        <Section title="Inventory" gridClass="grid-cols-2 lg:grid-cols-3">
          {loading || !data ? skeletons(3) : <>
            <MetricCard large Icon={Boxes} iconClass="text-gray-800" color="#06b6d4" label="Stock on Hand" value={data.inventory.stockOnHand.current} format={fmtUnits} />
            <div className="bg-white border border-gray-200 rounded p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs text-gray-400 font-light">Low Stock Items</p>
                <div className="p-1.5 rounded-lg bg-gray-50"><AlertTriangle size={16} className="text-gray-800" strokeWidth={1.5} /></div>
              </div>
              <p className="text-3xl font-light text-gray-900 mb-3">{data.inventory.lowStock.current}</p>
              {data.inventory.lowStock.items.length > 0 && (
                <ol className="space-y-1.5 border-t border-gray-50 pt-3">
                  {data.inventory.lowStock.items.map((p) => (
                    <li key={p.name} className="flex items-center justify-between gap-2">
                      <p className="text-xs font-light text-gray-700 truncate">{p.name}</p>
                      <span className="text-xs text-amber-500 font-light shrink-0">{p.stock} left</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
            <div className="bg-white border border-gray-200 rounded p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs text-gray-400 font-light">Out of Stock</p>
                <div className="p-1.5 rounded-lg bg-gray-50"><PackageX size={16} className="text-gray-800" strokeWidth={1.5} /></div>
              </div>
              <p className="text-3xl font-light text-gray-900 mb-3">{data.inventory.outOfStock.current}</p>
              {data.inventory.outOfStock.items.length > 0 && (
                <ol className="space-y-1.5 border-t border-gray-50 pt-3">
                  {data.inventory.outOfStock.items.map((p) => (
                    <li key={p.name}>
                      <p className="text-xs font-light text-gray-700 truncate">{p.name}</p>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </>}
        </Section>

        {/* Orders & Vouchers */}
        <Section title="Orders & Vouchers" gridClass="grid-cols-2 lg:grid-cols-4">
          {loading || !data ? skeletons(4) : <>
            <MetricCard large Icon={Truck} iconClass="text-gray-800" color="#14b8a6" label="Delivery Rate" value={data.orders.deliveryRate.current} prior={data.orders.deliveryRate.prior} format={fmtPct} />
            <MetricCard large Icon={XCircle} iconClass="text-gray-800" color="#f87171" label="Cancellation Rate" value={data.orders.cancelRate.current} prior={data.orders.cancelRate.prior} format={fmtPct} invertTrend />
            <MetricCard large Icon={Ticket} iconClass="text-gray-800" color="#a78bfa" label="Vouchers Used" value={data.vouchers.used.current} prior={data.vouchers.used.prior} format={fmtNum} />
            <MetricCard large Icon={Tag} iconClass="text-gray-800" color="#fb923c" label="Discount Given" value={data.vouchers.totalDiscount.current} prior={data.vouchers.totalDiscount.prior} format={fmtKD} invertTrend />
          </>}
        </Section>

      </div>
    </div>
  );
}
