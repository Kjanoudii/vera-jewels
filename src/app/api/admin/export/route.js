import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

function fmtDate(d) {
  return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function cell(val) {
  if (val == null) return "";
  const str = String(val);
  return str.includes(",") || str.includes('"') || str.includes("\n")
    ? `"${str.replace(/"/g, '""')}"`
    : str;
}

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const orders = await prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: "asc" },
  });

  const headers = [
    "Date", "Name", "Number", "Email", "Order",
    "Amount (KD)", "50% Upfront Payment (KD)", "Discount Voucher",
    "Payment Method", "Total Amount (KD)", "Delivered", "Notes",
    "Order Number", "Status", "Source",
  ];

  const rows = orders.map((order) => {
    const itemsList = order.items.map((i) => i.quantity > 1 ? `${i.productName} x${i.quantity}` : i.productName).join("; ");
    const subtotal = order.total + (order.voucherDiscount ?? 0);
    const discountVoucher = order.voucherCode
      ? `${order.voucherCode} (-${(order.voucherDiscount ?? 0).toFixed(3)})`
      : "";

    return [
      fmtDate(order.createdAt),
      order.customerName,
      order.customerPhone ?? "",
      order.customerEmail ?? "",
      itemsList,
      subtotal.toFixed(3),
      (order.total / 2).toFixed(3),
      discountVoucher,
      order.paymentMethod ?? "",
      order.total.toFixed(3),
      (order.status === "completed" || order.status === "delivered") ? "TRUE" : "FALSE",
      order.notes ?? "",
      order.orderNumber,
      order.status,
      order.source,
    ].map(cell).join(",");
  });

  const csv = "﻿" + [headers.join(","), ...rows].join("\r\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="vera-orders-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
