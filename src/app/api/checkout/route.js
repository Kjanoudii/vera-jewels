import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";
import prisma from "@/lib/db";
import { sendVerificationEmail } from "@/lib/email";

export async function POST(request) {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) return NextResponse.json({ error: "Please sign in to place an order" }, { status: 401 });

  let userId;
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    userId = payload.id;
  } catch {
    return NextResponse.json({ error: "Invalid session" }, { status: 401 });
  }

  const body = await request.json();
  const { items, deliveryAddress, notes } = body;

  if (!items?.length) return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  if (!deliveryAddress?.governorate) return NextResponse.json({ error: "Delivery address is required" }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true, email: true } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  // Raw query to check verified — bypasses stale Prisma client
  const rows = await prisma.$queryRaw`SELECT verified FROM "User" WHERE id = ${userId}`;
  const verified = rows[0]?.verified ?? false;

  if (!verified) {
    if (user.email && !user.email.endsWith("@vera.local")) {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      const verifyToken = await new SignJWT({ id: userId, purpose: "email-verification" })
        .setProtectedHeader({ alg: "HS256" })
        .setExpirationTime("24h")
        .sign(secret);
      sendVerificationEmail({ name: user.name, email: user.email, token: verifyToken }).catch(() => {});
    }
    return NextResponse.json({ error: "Please verify your email address before placing an order. We've sent a verification link to your inbox." }, { status: 403 });
  }

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const count = await prisma.order.count();
  const orderNumber = `ORD-${String(count + 1).padStart(5, "0")}`;

  const productIds = items.map((i) => i.productId).filter(Boolean);
  const products = await prisma.product.findMany({ where: { id: { in: productIds } }, select: { id: true, weight: true } });
  const weightMap = Object.fromEntries(products.map((p) => [p.id, p.weight]));

  const order = await prisma.order.create({
    data: {
      orderNumber,
      userId,
      customerName: user.name,
      customerEmail: user.email,
      deliveryAddress,
      notes: notes || null,
      total,
      source: "web",
      items: {
        create: items.map((i) => ({
          productId: i.productId,
          productName: i.productName,
          price: i.price,
          quantity: i.quantity,
          weight: weightMap[i.productId] ?? null,
        })),
      },
    },
    include: { items: true },
  });

  return NextResponse.json(order, { status: 201 });
}
