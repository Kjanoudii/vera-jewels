import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

function fmtDate(d) {
  return d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }) : "";
}

function cell(val) {
  if (val == null) return "";
  const str = String(val);
  return str.includes(",") || str.includes('"') || str.includes("\n")
    ? `"${str.replace(/"/g, '""')}"`
    : str;
}

export async function GET(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const followup = new URL(request.url).searchParams.get("followup") === "true";

  const users = await prisma.user.findMany({
    where: { role: "customer", ...(followup && { email: { endsWith: "@vera.local" } }) },
    orderBy: { createdAt: "desc" },
    select: {
      name: true,
      email: true,
      phone: true,
      governorate: true,
      area: true,
      block: true,
      street: true,
      house: true,
      floor: true,
      apartment: true,
      addressDetails: true,
      birthday: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
  });

  const headers = [
    "Name", "Email", "Phone",
    "Governorate", "Area", "Block", "Street", "House", "Floor", "Apartment", "Address Details",
    "Birthday", "Orders", "Joined",
  ];

  const rows = users.map((u) => [
    u.name,
    u.email,
    u.phone ?? "",
    u.governorate ?? "",
    u.area ?? "",
    u.block ?? "",
    u.street ?? "",
    u.house ?? "",
    u.floor ?? "",
    u.apartment ?? "",
    u.addressDetails ?? "",
    fmtDate(u.birthday),
    u._count.orders,
    fmtDate(u.createdAt),
  ].map(cell).join(","));

  const csv = "﻿" + [headers.join(","), ...rows].join("\r\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="vera-${followup ? "followup" : "users"}-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
