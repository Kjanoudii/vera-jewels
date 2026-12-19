import { NextResponse } from "next/server";
import { jwtVerify, SignJWT } from "jose";
import prisma from "@/lib/db";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");
  const base = process.env.NEXT_PUBLIC_BASE_URL || "https://verajewels.com";

  if (!token) return NextResponse.redirect(`${base}/account?verified=invalid`);

  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);

    if (payload.purpose !== "email-verification") {
      return NextResponse.redirect(`${base}/account?verified=invalid`);
    }

    await prisma.user.update({
      where: { id: payload.id },
      data: { verified: true },
    });

    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: { id: true, email: true, name: true, role: true },
    });
    const authToken = await new SignJWT({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("7d")
      .sign(secret);

    const response = NextResponse.redirect(`${base}/me?verified=1`);
    response.cookies.set("auth_token", authToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });
    return response;
  } catch {
    return NextResponse.redirect(`${base}/account?verified=expired`);
  }
}
