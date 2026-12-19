import { NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { cookies } from "next/headers";
import prisma from "@/lib/db";
import { generateUniqueCode } from "@/lib/giftCard";
import { sendBirthdayVoucherEmail } from "@/lib/email";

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

export async function PUT(request) {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name, country, governorate, area, block, street, house, floor, apartment, addressDetails, phone, birthday } = await request.json();

  const existing = await prisma.user.findUnique({ where: { id: auth.id }, select: { birthday: true, email: true, name: true } });
  const birthdayBeingSetForFirstTime = !existing?.birthday && !!birthday;

  const user = await prisma.user.update({
    where: { id: auth.id },
    data: {
      name: name || undefined,
      country: country ?? null,
      governorate: governorate ?? null,
      area: area ?? null,
      block: block ?? null,
      street: street ?? null,
      house: house ?? null,
      floor: floor ?? null,
      apartment: apartment ?? null,
      addressDetails: addressDetails ?? null,
      phone: phone ?? null,
      birthday: birthday ? new Date(birthday) : null,
    },
    select: { id: true, name: true, email: true, role: true, country: true, governorate: true, area: true, block: true, street: true, house: true, floor: true, apartment: true, addressDetails: true, phone: true, birthday: true },
  });

  if (birthdayBeingSetForFirstTime && existing.email) {
    const expiresAt = new Date();
    expiresAt.setFullYear(expiresAt.getFullYear() + 1);
    const code = await generateUniqueCode();
    await prisma.voucher.create({
      data: {
        code,
        type: "percentage",
        value: 5,
        expiresAt,
        recipientEmail: existing.email,
        senderName: "Vera Jewels",
        message: "Happy Birthday! Enjoy 5% off your next order.",
      },
    });
    sendBirthdayVoucherEmail({
      name: existing.name,
      email: existing.email,
      code,
    }).catch((err) => console.error("Birthday voucher email failed:", err));
  }

  return NextResponse.json(user);
}
