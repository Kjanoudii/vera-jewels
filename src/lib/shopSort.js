import prisma from "@/lib/db";

function getOrderBy(sort) {
  if (sort === "price_asc") return { price: "asc" };
  if (sort === "price_desc") return { price: "desc" };
  if (sort === "popular" || !sort) return { orderItems: { _count: "desc" } };
  return { createdAt: "desc" };
}

export async function getProductsSorted(where, sort) {
  return prisma.product.findMany({ where, orderBy: getOrderBy(sort) });
}
