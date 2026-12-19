import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { updates = [], variantUpdates = [], combinationUpdates = [] } = await request.json();

  const txns = [];

  // Product-level stock/sku updates
  for (const { id, stock, sku } of updates) {
    txns.push(
      prisma.product.update({
        where: { id },
        data: {
          stock: stock !== undefined ? Number(stock) : undefined,
          sku: sku !== undefined ? (sku || null) : undefined,
        },
      })
    );
  }

  // Variant-choice stock updates — group by productId
  if (variantUpdates.length) {
    const byProduct = {};
    for (const u of variantUpdates) {
      if (!byProduct[u.productId]) byProduct[u.productId] = [];
      byProduct[u.productId].push(u);
    }
    const productIds = Object.keys(byProduct).map(Number);
    const products = await prisma.product.findMany({ where: { id: { in: productIds } } });

    for (const product of products) {
      const variants = Array.isArray(product.variants) ? product.variants.map((g) => ({
        ...g,
        choices: (g.choices || []).map((c) =>
          typeof c === "string" ? { label: c, sku: "", price: "", image: "", stock: 0 } : { stock: 0, ...c }
        ),
      })) : [];

      for (const u of byProduct[product.id]) {
        const group = variants[u.variantIdx];
        if (group?.choices[u.choiceIdx] !== undefined) {
          group.choices[u.choiceIdx] = { ...group.choices[u.choiceIdx], stock: Number(u.stock) };
        }
      }

      txns.push(prisma.product.update({ where: { id: product.id }, data: { variants } }));
    }
  }

  if (combinationUpdates.length) {
    const byProduct = {};
    for (const u of combinationUpdates) {
      if (!byProduct[u.productId]) byProduct[u.productId] = [];
      byProduct[u.productId].push(u);
    }
    const productIds = Object.keys(byProduct).map(Number);
    const products = await prisma.product.findMany({ where: { id: { in: productIds } } });

    for (const product of products) {
      const variants = product.variants && !Array.isArray(product.variants) ? { ...product.variants } : product.variants;
      const combinations = Array.isArray(variants?.combinations) ? [...variants.combinations] : [];
      for (const u of byProduct[product.id]) {
        if (combinations[u.combinationIdx] !== undefined) {
          combinations[u.combinationIdx] = { ...combinations[u.combinationIdx], stock: Number(u.stock) };
        }
      }
      txns.push(prisma.product.update({ where: { id: product.id }, data: { variants: { ...variants, combinations } } }));
    }
  }

  await prisma.$transaction(txns);
  return NextResponse.json({ ok: true });
}
