import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import prisma from "@/lib/db";
import { scheduleCartAbandonmentEmail, cancelScheduledEmail } from "@/lib/email";

const ABANDONMENT_DELAY_MS = 1 * 60 * 1000; // change to 2 * 60 * 60 * 1000 in production

async function getAuthUser() {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) return null;
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch {
    return null;
  }
}

export async function POST(request) {
  const auth = await getAuthUser();
  if (!auth) { console.log("[CartSave] 401 — no auth token"); return NextResponse.json({}, { status: 401 }); }

  const { items } = await request.json();
  console.log("[CartSave] user", auth.id, "items:", items?.length);
  if (!items?.length) return NextResponse.json({ ok: true });

  const user = await prisma.user.findUnique({
    where: { id: auth.id },
    select: { email: true, name: true },
  });
  if (!user) return NextResponse.json({}, { status: 404 });

  // Cancel any previously scheduled email before rescheduling
  const existing = await prisma.abandonedCart.findUnique({ where: { userId: auth.id } });
  if (existing?.scheduledEmailId) {
    await cancelScheduledEmail(existing.scheduledEmailId);
  }

  const scheduledAt = new Date(Date.now() + ABANDONMENT_DELAY_MS).toISOString();
  const scheduledEmailId = await scheduleCartAbandonmentEmail({
    email: user.email,
    name: user.name,
    items,
    scheduledAt,
  }).catch((err) => { console.error("[CartSave] Resend error:", err); return null; });

  await prisma.abandonedCart.upsert({
    where: { userId: auth.id },
    create: { userId: auth.id, email: user.email, name: user.name, cartJson: items, scheduledEmailId },
    update: { cartJson: items, email: user.email, name: user.name, scheduledEmailId },
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ ok: true });

  const existing = await prisma.abandonedCart.findUnique({ where: { userId: auth.id } });
  if (existing?.scheduledEmailId) {
    await cancelScheduledEmail(existing.scheduledEmailId);
  }

  await prisma.abandonedCart.deleteMany({ where: { userId: auth.id } }).catch(() => {});
  return NextResponse.json({ ok: true });
}
