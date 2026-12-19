import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { sendAdminNotification } from "@/lib/email";

export async function POST(req) {
  const { email } = await req.json();
  if (!email) return NextResponse.json({ error: "Email required" }, { status: 400 });

  const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });

  await prisma.newsletterSubscriber.upsert({
    where: { email },
    update: {},
    create: { email },
  });

  if (existing) {
    return NextResponse.json({ ok: true, alreadySubscribed: true });
  }

  if (!existing) {
    try {
      await sendAdminNotification({
        subject: "New newsletter subscriber",
        html: `<p><strong>${email}</strong> just subscribed to the Vera Jewels newsletter.</p>`,
      });
      console.log("Newsletter notification sent for:", email);
    } catch (err) {
      console.error("Newsletter notification failed:", err);
    }
  } else {
    console.log("Already subscribed:", email);
  }

  return NextResponse.json({ ok: true });
}
