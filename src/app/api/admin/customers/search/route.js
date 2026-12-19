import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();

  if (!q || q.length < 3) return NextResponse.json([]);

  const users = await prisma.user.findMany({
    where: {
      OR: [
        { phone: { contains: q } },
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
      ],
    },
    select: { id: true, name: true, email: true, phone: true, governorate: true, area: true, block: true, street: true, house: true, floor: true, apartment: true, addressDetails: true },
    take: 6,
  });

  return NextResponse.json(users);
}
