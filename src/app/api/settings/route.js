import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const prefix = searchParams.get("prefix");
  const rows = await prisma.siteSetting.findMany(
    prefix ? { where: { key: { startsWith: prefix } } } : undefined
  );
  return NextResponse.json(Object.fromEntries(rows.map((r) => [r.key, r.value])));
}

export async function PATCH(req) {
  const { key, value } = await req.json();
  const setting = await prisma.siteSetting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
  return NextResponse.json(setting);
}
