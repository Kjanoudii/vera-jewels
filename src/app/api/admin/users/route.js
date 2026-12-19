import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function POST(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { name, email: rawEmail, password, phone, role = "customer" } = await request.json();

  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }
  if (!["customer", "employee", "admin"].includes(role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  try {
    const phoneKey = phone ? phone.replace(/\D/g, "") : null;
    const email = rawEmail?.trim() || (phoneKey ? `${phoneKey}@vera.local` : `guest_${Date.now()}@vera.local`);

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "A user with this email already exists" }, { status: 409 });
    }

    const hashed = await bcrypt.hash(password || crypto.randomUUID(), 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashed, role, ...(phone ? { phone } : {}) },
      select: { id: true, name: true, email: true, role: true },
    });

    return NextResponse.json(user, { status: 201 });
  } catch (err) {
    console.error("Create user error:", err);
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
  }
}
