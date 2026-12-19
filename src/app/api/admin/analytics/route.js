import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const days = Math.min(365, Math.max(2, parseInt(searchParams.get("days") ?? "30")));

  const now = new Date();
  const periodStart = new Date(now.getTime() - days * 86400000);
  const priorStart = new Date(now.getTime() - 2 * days * 86400000);

  const [recentOrders, allOrdersRaw, stockAgg, lowStockCount, outOfStockCount, rawOrderItems, allProducts] = await Promise.all([
    prisma.order.findMany({
      where: { createdAt: { gte: priorStart, lte: now } },
      select: {
        createdAt: true,
        total: true,
        status: true,
        customerEmail: true,
        userId: true,
        voucherCode: true,
        voucherDiscount: true,
        items: { select: { quantity: true } },
      },
    }),
    prisma.order.findMany({
      select: { customerEmail: true, userId: true },
    }),
    prisma.product.aggregate({ _sum: { stock: true } }),
    prisma.product.findMany({ where: { stock: { lte: 5, gt: 0 } }, select: { name: true, stock: true }, orderBy: { stock: "asc" } }),
    prisma.product.findMany({ where: { stock: 0 }, select: { name: true }, orderBy: { name: "asc" } }),
    prisma.orderItem.findMany({
      where: { order: { createdAt: { gte: periodStart, lte: now }, status: { not: "cancelled" } } },
      select: { productId: true, productName: true, quantity: true },
    }),
    prisma.product.findMany({ select: { id: true, name: true, categoryName: true } }),
  ]);

  // Resolve order item → clean product name
  const productById = Object.fromEntries(allProducts.map(p => [p.id, p]));
  const productNameById = Object.fromEntries(allProducts.map(p => [p.id, p.name]));
  const productNamesSorted = allProducts.map(p => p.name).sort((a, b) => b.length - a.length);

  function resolveProductName(item) {
    if (item.productId && productNameById[item.productId]) return productNameById[item.productId];
    const raw = (item.productName ?? "").replace(/^-\s*/, "");
    const rawLower = raw.toLowerCase();
    for (const name of productNamesSorted) {
      if (rawLower.startsWith(name.toLowerCase())) return name;
    }
    const commaIdx = raw.indexOf(",");
    return (commaIdx === -1 ? raw : raw.slice(0, commaIdx)).trim();
  }

  const productNameByNameLower = Object.fromEntries(allProducts.map(p => [p.name.toLowerCase(), p]));

  function resolveCategory(item) {
    if (item.productId && productById[item.productId]) return productById[item.productId].categoryName ?? null;
    const raw = (item.productName ?? "").replace(/^-\s*/, "");
    const rawLower = raw.toLowerCase();
    for (const name of productNamesSorted) {
      if (rawLower.startsWith(name.toLowerCase())) return productNameByNameLower[name.toLowerCase()]?.categoryName ?? null;
    }
    return null;
  }

  const qtyByName = {};
  const qtyByCategory = {};
  for (const item of rawOrderItems) {
    const name = resolveProductName(item);
    qtyByName[name] = (qtyByName[name] ?? 0) + (item.quantity ?? 0);
    const category = resolveCategory(item);
    if (category) qtyByCategory[category] = (qtyByCategory[category] ?? 0) + (item.quantity ?? 0);
  }
  const productSales = Object.entries(qtyByName).sort((a, b) => b[1] - a[1]);
  const categorySales = Object.entries(qtyByCategory).sort((a, b) => b[1] - a[1]).map(([name, qty]) => ({ name, qty }));

  // Total order count per customer key across all time
  const totalOrderCount = {};
  for (const o of allOrdersRaw) {
    const key = o.customerEmail ?? (o.userId ? `u${o.userId}` : null);
    if (!key) continue;
    totalOrderCount[key] = (totalOrderCount[key] ?? 0) + 1;
  }

  const current = recentOrders.filter(o => new Date(o.createdAt) >= periodStart);
  const prior = recentOrders.filter(o => new Date(o.createdAt) < periodStart);

  const notCancelled = (arr) => arr.filter(o => o.status !== "cancelled");
  const sum = (arr, fn) => arr.reduce((s, x) => s + fn(x), 0);
  const qty = (o) => sum(o.items, i => i.quantity);

  // Sales
  const validCurrent = notCancelled(current);
  const validPrior = notCancelled(prior);
  const currentRevenue = sum(validCurrent, o => o.total);
  const priorRevenue = sum(validPrior, o => o.total);
  const currentAOV = validCurrent.length ? currentRevenue / validCurrent.length : 0;
  const priorAOV = validPrior.length ? priorRevenue / validPrior.length : 0;
  const currentUnits = sum(validCurrent, qty);
  const priorUnits = sum(validPrior, qty);

  // Sparklines — daily buckets for current period
  const startMs = periodStart.getTime();
  const dayMs = 86400000;
  function buckets(orders, getValue) {
    const b = Array(days).fill(0);
    for (const o of orders) {
      const idx = Math.floor((new Date(o.createdAt).getTime() - startMs) / dayMs);
      if (idx >= 0 && idx < days) b[idx] += getValue(o);
    }
    return b;
  }

  const revenueSparkline = buckets(validCurrent, o => o.total);
  const ordersSparkline = buckets(validCurrent, () => 1);
  const unitsSparkline = buckets(validCurrent, qty);
  const aovSparkline = revenueSparkline.map((rev, i) => ordersSparkline[i] > 0 ? rev / ordersSparkline[i] : 0);

  // Customers — new = 1 order ever total, returning = 2+ orders ever total
  const seenKeys = new Set();
  let newCustomers = 0;
  let returningCustomers = 0;

  for (const o of current) {
    const key = o.customerEmail ?? (o.userId ? `u${o.userId}` : null);
    if (!key || seenKeys.has(key)) continue;
    seenKeys.add(key);
    if ((totalOrderCount[key] ?? 0) === 1) newCustomers++;
    else returningCustomers++;
  }

  const newSparkline = (() => {
    const seen = new Set();
    return buckets(current, (o) => {
      const key = o.customerEmail ?? (o.userId ? `u${o.userId}` : null);
      if (!key || seen.has(key)) return 0;
      if ((totalOrderCount[key] ?? 0) === 1) { seen.add(key); return 1; }
      return 0;
    });
  })();

  // Order health
  const totalCurrent = current.length;
  const totalPrior = prior.length;
  const deliveredCurrent = current.filter(o => o.status === "completed" || o.status === "delivered").length;
  const deliveredPrior = prior.filter(o => o.status === "completed" || o.status === "delivered").length;
  const cancelledCurrent = current.filter(o => o.status === "cancelled").length;
  const cancelledPrior = prior.filter(o => o.status === "cancelled").length;
  const deliveryRate = totalCurrent ? (deliveredCurrent / totalCurrent) * 100 : 0;
  const priorDeliveryRate = totalPrior ? (deliveredPrior / totalPrior) * 100 : 0;
  const cancelRate = totalCurrent ? (cancelledCurrent / totalCurrent) * 100 : 0;
  const priorCancelRate = totalPrior ? (cancelledPrior / totalPrior) * 100 : 0;

  // Vouchers
  const vouchersUsed = current.filter(o => o.voucherCode).length;
  const priorVouchersUsed = prior.filter(o => o.voucherCode).length;
  const totalDiscount = sum(current, o => o.voucherDiscount ?? 0);
  const priorTotalDiscount = sum(prior, o => o.voucherDiscount ?? 0);

  const topProducts = productSales.slice(0, 5).map(([name, qty]) => ({ name, qty }));
  const bottomProducts = productSales.slice(-5).reverse().map(([name, qty]) => ({ name, qty }));
  const allProductSales = productSales.map(([name, qty]) => ({ name, qty }));

  return NextResponse.json({
    sales: {
      revenue: { current: currentRevenue, prior: priorRevenue, sparkline: revenueSparkline },
      orders: { current: validCurrent.length, prior: validPrior.length, sparkline: ordersSparkline },
      aov: { current: currentAOV, prior: priorAOV, sparkline: aovSparkline },
      unitsSold: { current: currentUnits, prior: priorUnits, sparkline: unitsSparkline },
    },
    customers: {
      new: { current: newCustomers, sparkline: newSparkline },
      returning: { current: returningCustomers },
    },
    inventory: {
      stockOnHand: { current: stockAgg._sum.stock ?? 0 },
      lowStock: { current: lowStockCount.length, items: lowStockCount.map(p => ({ name: p.name, stock: p.stock })) },
      outOfStock: { current: outOfStockCount.length, items: outOfStockCount.map(p => ({ name: p.name })) },
    },
    orders: {
      deliveryRate: { current: deliveryRate, prior: priorDeliveryRate },
      cancelRate: { current: cancelRate, prior: priorCancelRate },
    },
    vouchers: {
      used: { current: vouchersUsed, prior: priorVouchersUsed },
      totalDiscount: { current: totalDiscount, prior: priorTotalDiscount },
    },
    products: { top: topProducts, bottom: bottomProducts, all: allProductSales, byCategory: categorySales },
  });
}
