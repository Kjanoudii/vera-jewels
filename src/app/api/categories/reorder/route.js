import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { ids } = await request.json();

  await prisma.$transaction(
    ids.map((id, index) =>
      prisma.category.update({ where: { id }, data: { position: index } })
    )
  );

  revalidatePath("/categories");
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
