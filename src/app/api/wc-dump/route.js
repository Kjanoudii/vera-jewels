import { NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join } from "path";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim();
  const type = searchParams.get("type")?.trim();

  const data = JSON.parse(readFileSync(join(process.cwd(), "wc-products-dump.json"), "utf-8"));

  let result = data;
  if (id) result = data.filter((p) => String(p.id) === id);
  if (type) result = result.filter((p) => p.type === type);

  return NextResponse.json({ total: result.length, products: result });
}
