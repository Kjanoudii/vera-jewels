export const dynamic = 'force-dynamic'

import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ProductDetail from "./ProductDetail";

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });

  if (!product || product.hidden) notFound();

  let related = product.collectionSlug
    ? await prisma.product.findMany({
        where: {
          collectionSlug: product.collectionSlug,
          id: { not: product.id },
          hidden: false,
          NOT: { categorySlug: "gift-voucher" },
        },
        take: 4,
        orderBy: { createdAt: "desc" },
      })
    : [];

  if (related.length < 4) {
    const excludeIds = [...related.map((p) => p.id), product.id];
    const fromCategory = await prisma.product.findMany({
      where: {
        categorySlug: product.categorySlug,
        id: { notIn: excludeIds },
        hidden: false,
        NOT: { categorySlug: "gift-voucher" },
      },
      take: 4 - related.length,
      orderBy: { createdAt: "desc" },
    });
    related = [...related, ...fromCategory];
  }

  if (related.length < 4) {
    const excludeIds = [...related.map((p) => p.id), product.id];
    const fallback = await prisma.product.findMany({
      where: {
        id: { notIn: excludeIds },
        hidden: false,
        NOT: { categorySlug: "gift-voucher" },
      },
      take: 4 - related.length,
      orderBy: { createdAt: "desc" },
    });
    related = [...related, ...fallback];
  }

  return (
    <>
      <Header />
      <ProductDetail product={product} related={related} />
      <Footer />
    </>
  );
}
