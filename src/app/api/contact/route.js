import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { sendAdminNotification } from "@/lib/email";

export async function POST(req) {
  const { firstName, lastName, email, phone, message } = await req.json();

  if (!firstName || (!email && !phone) || !message) {
    return NextResponse.json({ error: "First name, message, and at least an email or phone number are required." }, { status: 400 });
  }

  const entry = await prisma.contactMessage.create({
    data: { firstName, lastName: lastName || "", email: email || "", phone: phone || null, message },
  });

  sendAdminNotification({
    subject: `New message from ${firstName} ${lastName || ""}`.trim(),
    html: `<p><strong>From:</strong> ${firstName} ${lastName || ""}</p>${email ? `<p><strong>Email:</strong> ${email}</p>` : ""}${phone ? `<p><strong>Phone:</strong> ${phone}</p>` : ""}<p><strong>Message:</strong></p><p style="white-space:pre-wrap">${message}</p>`,
  }).catch((err) => console.error("Admin notification failed:", err));

  return NextResponse.json(entry, { status: 201 });
}
