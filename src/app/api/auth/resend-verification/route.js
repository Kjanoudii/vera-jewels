import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";
import prisma from "@/lib/db";
import { sendVerificationEmail } from "@/lib/email";

export async function POST() {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  let userId;
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    userId = payload.id;
  } catch {
    return NextResponse.json({ error: "Invalid session" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true, verified: true },
  });

  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
  if (user.verified) return NextResponse.json({ error: "Email already verified" }, { status: 400 });

  const secret = new TextEncoder().encode(process.env.JWT_SECRET);
  const verifyToken = await new SignJWT({ id: userId, purpose: "email-verification" })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("24h")
    .sign(secret);

  await sendVerificationEmail({ name: user.name, email: user.email, token: verifyToken });

  return NextResponse.json({ ok: true });
}
