"use client";

import { useQuery } from "@tanstack/react-query";
import { use } from "react";
import { ProductForm } from "@/components/ProductForm";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const token = useAuth((s) => s.token);
  const products = useQuery({
    queryKey: queryKeys.sellerProducts(token),
    queryFn: () => sellerAdapter.products(token!),
    enabled: Boolean(token),
  });
  const existing = products.data?.find((p) => p.id === id);
  if (products.isLoading) return <p className="py-10 text-center text-neutral-500">Loading product…</p>;
  if (!existing) return <p className="py-10 text-center text-neutral-500">Product not found in your shop.</p>;
  return (
    <div>
      <h2 className="mb-4 text-lg font-extrabold">Edit product</h2>
      <ProductForm existing={existing} />
    </div>
  );
}
