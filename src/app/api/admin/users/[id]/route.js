import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const userId = parseInt(id);
  const { name, email, phone, birthday, governorate, area, block, street, house, floor, apartment, addressDetails, verified } = await request.json();

  if (email) {
    const conflict = await prisma.user.findFirst({ where: { email, NOT: { id: userId } } });
    if (conflict) return NextResponse.json({ error: "Email already in use" }, { status: 409 });
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(name !== undefined && { name }),
      ...(email !== undefined && { email: email || null }),
      ...(phone !== undefined && { phone }),
      ...(birthday !== undefined && { birthday: birthday ? new Date(birthday) : null }),
      ...(governorate !== undefined && { governorate: governorate || null }),
      ...(area !== undefined && { area: area || null }),
      ...(block !== undefined && { block: block || null }),
      ...(street !== undefined && { street: street || null }),
      ...(house !== undefined && { house: house || null }),
      ...(floor !== undefined && { floor: floor || null }),
      ...(apartment !== undefined && { apartment: apartment || null }),
      ...(addressDetails !== undefined && { addressDetails: addressDetails || null }),
      ...(verified !== undefined && { verified }),
    },
    select: { id: true, name: true, email: true, phone: true, birthday: true },
  });

  return NextResponse.json(user);
}

export async function DELETE(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const userId = parseInt(id);

  // Unlink orders instead of cascading — preserve order history
  await prisma.order.updateMany({ where: { userId }, data: { userId: null } });
  await prisma.user.delete({ where: { id: userId } });

  return NextResponse.json({ ok: true });
}
