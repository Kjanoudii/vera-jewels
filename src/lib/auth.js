import { jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

async function decodeToken(token) {
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch {
    return null;
  }
}

export async function getSessionUser() {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) return null;
  return decodeToken(token);
}

export async function requireAdmin() {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  const payload = await decodeToken(token);
  if (!payload) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  if (payload.role !== "admin") return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  return { user: payload };
}

export async function requireStaff() {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  const payload = await decodeToken(token);
  if (!payload) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  if (payload.role !== "admin" && payload.role !== "employee") return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  return { user: payload };
}
