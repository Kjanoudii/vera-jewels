import { NextResponse } from "next/server";
import { SignJWT } from "jose";
import bcrypt from "bcryptjs";
import prisma from "@/lib/db";
import { sendVerificationEmail } from "@/lib/email";

export async function POST(request) {
  const { name, email, password } = await request.json();

  if (!name || !email || !password) {
    return NextResponse.json({ error: "All fields are required" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "Email already in use" }, { status: 409 });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, password: hashed, role: "customer", verified: false },
  });

  const secret = new TextEncoder().encode(process.env.JWT_SECRET);

  // Verification token — 24hr expiry
  const verifyToken = await new SignJWT({ id: user.id, purpose: "email-verification" })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("24h")
    .sign(secret);

  sendVerificationEmail({ name, email, token: verifyToken }).catch(() => {});

  // Auth token — logged in but unverified
  const authToken = await new SignJWT({ id: user.id, email: user.email, name: user.name, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(secret);

  const response = NextResponse.json(
    { success: true, user: { id: user.id, name: user.name, email: user.email, role: user.role }, needsVerification: true },
    { status: 201 }
  );
  response.cookies.set("auth_token", authToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });

  return response;
}
