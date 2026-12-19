export const dynamic = 'force-dynamic'

import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import CustomerDetailClient from "./CustomerDetailClient";

export default async function CustomerPage({ params }) {
  const { id } = await params;

  const user = await prisma.user.findUnique({
    where: { id: Number(id) },
    include: {
      orders: {
        orderBy: { createdAt: "desc" },
        include: { items: true },
      },
    },
  });

  if (!user) notFound();

  return <CustomerDetailClient user={user} />;
}
