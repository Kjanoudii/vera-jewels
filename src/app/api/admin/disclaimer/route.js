import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const KEY = "disclaimer";
const DEFAULT = "The weight of the stones and gold is an average value provided for reference purposes only.\nGold weight, Gems Values, and appearance may vary in the delivered piece.";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const setting = await prisma.siteSettings.findUnique({ where: { key: KEY } });
  return NextResponse.json({ value: setting?.value ?? DEFAULT });
}

export async function PUT(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { value } = await request.json();
  if (typeof value !== "string") return NextResponse.json({ error: "Invalid" }, { status: 400 });

  await prisma.siteSettings.upsert({
    where: { key: KEY },
    update: { value },
    create: { key: KEY, value },
  });

  return NextResponse.json({ ok: true });
}
