export const dynamic = 'force-dynamic'

import prisma from "@/lib/db";
import ProductForm from "../../ProductForm";
import { notFound } from "next/navigation";

export const metadata = { title: "Edit Product - Admin" };

export default async function EditProductPage({ params }) {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id: parseInt(id) } });
  if (!product) notFound();

  return (
    <div className="p-10">
      <h1 className="text-2xl font-light text-gray-800 mb-8">Edit Product</h1>
      <ProductForm initial={product} />
    </div>
  );
}
