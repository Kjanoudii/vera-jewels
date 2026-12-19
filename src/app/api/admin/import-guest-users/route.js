import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

async function buildCandidates() {
  // Orders with no linked user but with an email
  const guestOrders = await prisma.order.findMany({
    where: { userId: null, customerEmail: { not: null } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      customerName: true,
      customerEmail: true,
      customerPhone: true,
    },
  });

  // Deduplicate by email (case-insensitive), keep first (most recent) occurrence
  const seen = new Map();
  for (const o of guestOrders) {
    const key = o.customerEmail.toLowerCase();
    if (!seen.has(key)) seen.set(key, o);
  }

  // Filter out emails that already have a user account
  const emails = [...seen.keys()];
  const existing = await prisma.user.findMany({
    where: { email: { in: emails } },
    select: { email: true },
  });
  const existingEmails = new Set(existing.map((u) => u.email.toLowerCase()));

  return [...seen.values()].filter(
    (o) => !existingEmails.has(o.customerEmail.toLowerCase())
  );
}

// GET — preview: how many would be imported
export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const candidates = await buildCandidates();
  return NextResponse.json({ count: candidates.length });
}

// POST — run the import
export async function POST() {
  const { error } = await requireAdmin();
  if (error) return error;

  const candidates = await buildCandidates();
  if (candidates.length === 0) {
    return NextResponse.json({ created: 0 });
  }

  // Random unusable password — they must use "forgot password" to set one
  const placeholderHash = await bcrypt.hash(
    Math.random().toString(36) + Math.random().toString(36),
    10
  );

  let created = 0;
  for (const candidate of candidates) {
    try {
      const user = await prisma.user.create({
        data: {
          name: candidate.customerName,
          email: candidate.customerEmail.toLowerCase(),
          phone: candidate.customerPhone ?? null,
          password: placeholderHash,
          role: "customer",
        },
      });

      // Link all their guest orders to the new user account
      await prisma.order.updateMany({
        where: {
          userId: null,
          customerEmail: { equals: candidate.customerEmail, mode: "insensitive" },
        },
        data: { userId: user.id },
      });

      created++;
    } catch {
      // Skip if email conflict (race condition)
    }
  }

  return NextResponse.json({ created });
}
