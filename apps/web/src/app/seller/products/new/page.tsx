"use client";

import { ProductForm } from "@/components/ProductForm";

export default function NewProductPage() {
  return (
    <div>
      <h2 className="mb-4 text-lg font-extrabold">Add a product</h2>
      <ProductForm />
    </div>
  );
}
