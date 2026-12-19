import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { sendOrderConfirmationEmail } from "@/lib/email";
import prisma from "@/lib/db";

export async function POST(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { email } = await request.json();

  // Pull 2 real products so image + description render in the test PDF
  const realProducts = await prisma.product.findMany({
    where: { NOT: { categorySlug: "gift-voucher" } },
    select: { name: true, price: true, images: true, shortDescription: true, description: true },
    take: 2,
    orderBy: { createdAt: "desc" },
  });

  const fakeOrder = {
    orderNumber: "ORD-TEST",
    customerName: "Test Customer",
    customerEmail: email,
    customerPhone: "+965 00000000",
    total: realProducts.reduce((s, p) => s + p.price, 0),
    createdAt: new Date(),
    notes: "This is a test note.",
    deliveryAddress: {
      governorate: "Hawalli (حولي)",
      area: "Salmiya",
      block: "3",
      street: "5",
      house: "12",
      floor: "2",
      apartment: "4",
    },
    user: { civilId: "123456789" },
  };

  const fakeItems = realProducts.map((p) => ({
    productName: p.name,
    price: p.price,
    quantity: 1,
    image: p.images[0] ?? null,
    description: p.shortDescription || p.description || "",
  }));

  try {
    await sendOrderConfirmationEmail(fakeOrder, fakeItems);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Test email error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
