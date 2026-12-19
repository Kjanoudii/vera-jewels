import prisma from "@/lib/db";

export function extractVariantSkus(variants) {
  if (!variants) return [];
  // New format: { groups, combinations }
  if (!Array.isArray(variants) && variants.combinations) {
    return variants.combinations.map((c) => c.sku?.trim()).filter(Boolean);
  }
  // Old format: [{ name, choices }]
  return variants
    .flatMap((v) => v.choices || [])
    .map((c) => (typeof c === "string" ? null : c.sku?.trim()))
    .filter(Boolean);
}

export async function checkSkuConflict(incomingSkus, excludeId = null) {
  if (!incomingSkus.length) return null;
  const others = await prisma.product.findMany({
    where: excludeId ? { id: { not: excludeId } } : {},
    select: { name: true, variants: true },
  });
  for (const p of others) {
    const existing = extractVariantSkus(p.variants);
    const conflict = incomingSkus.find((s) => existing.includes(s));
    if (conflict) return `SKU "${conflict}" is already used in "${p.name}"`;
  }
  return null;
}
