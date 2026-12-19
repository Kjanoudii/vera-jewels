import prisma from "@/lib/db";

export async function logActivity({ action, entityType, entityId, entityLabel, userId, meta }) {
  try {
    await prisma.activityLog.create({
      data: {
        action,
        entityType,
        entityId: entityId ?? null,
        entityLabel: entityLabel ?? null,
        userId: userId ?? null,
        meta: meta ?? undefined,
      },
    });
  } catch (err) {
    console.error("activityLog:", err.message);
  }
}
