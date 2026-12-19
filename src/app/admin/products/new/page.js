export const dynamic = 'force-dynamic'

import ProductForm from "../ProductForm";

export const metadata = { title: "Add Product - Admin" };

export default function NewProductPage() {
  return (
    <div className="p-10">
      <h1 className="text-2xl font-light text-gray-800 mb-8">Add Product</h1>
      <ProductForm />
    </div>
  );
}
