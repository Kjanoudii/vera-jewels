import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireStaff } from "@/lib/auth";

export async function GET(request) {
  const { error } = await requireStaff();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const entityType = searchParams.get("entityType") || null;
  const cursor = searchParams.get("cursor") ? parseInt(searchParams.get("cursor")) : undefined;
  const limit = 50;

  const where = {};
  if (entityType) where.entityType = entityType;
  if (cursor) where.id = { lt: cursor };

  const logs = await prisma.activityLog.findMany({
    where,
    orderBy: { id: "desc" },
    take: limit + 1,
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  const hasMore = logs.length > limit;
  if (hasMore) logs.pop();

  return NextResponse.json({
    logs,
    nextCursor: hasMore ? logs[logs.length - 1].id : null,
  });
}
