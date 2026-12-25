"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { formatPrice } from "@ai-store/shared";
import { EmptyState, ProductImage, StatusBadge } from "@/components/ui";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export default function SellerProductsPage() {
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const products = useQuery({
    queryKey: queryKeys.sellerProducts(token),
    queryFn: () => sellerAdapter.products(token!),
    enabled: Boolean(token),
  });
  const remove = useMutation({
    mutationFn: (id: string) => sellerAdapter.deleteProduct(token!, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.sellerProducts() }),
  });

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-extrabold">Your products</h2>
        <Link
          href="/seller/products/new"
          className="rounded-xl bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700"
        >
          + Add product (AI assist)
        </Link>
      </div>
      {products.isLoading && <p className="py-10 text-center text-neutral-500">Loading products…</p>}
      {products.data?.length === 0 && (
        <EmptyState emoji="🛍️" title="No products yet">
          <p>
            Add your first product — the AI listing assistant writes the title and description from keywords.
          </p>
        </EmptyState>
      )}
      <div className="space-y-3">
        {(products.data ?? []).map((p) => (
          <article
            key={p.id}
            className="flex flex-wrap items-center gap-4 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5"
          >
            <ProductImage
              imageUrl={p.imageUrl}
              gradient={p.gradient}
              emoji={p.emoji}
              alt={p.title}
              className="h-16 w-16 shrink-0 rounded-2xl"
              emojiClassName="text-4xl"
            />
            <div className="min-w-0 flex-1">
              <Link href={`/product/${p.slug}`} className="line-clamp-1 font-bold hover:underline">
                {p.title}
              </Link>
              <p className="text-sm text-neutral-500">
                {p.categorySlug.replaceAll("-", " ")} · {p.isDigital ? "⚡ Digital" : "📦 Physical"} ·{" "}
                {p.soldCount.toLocaleString()} sold · {p.stock} in stock · ★ {p.rating || "—"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-extrabold text-brand-700">{formatPrice(p.priceCents)}</p>
              {p.compareAtCents && (
                <p className="text-sm text-neutral-400 line-through">{formatPrice(p.compareAtCents)}</p>
              )}
            </div>
            <StatusBadge status={p.status} />
            <div className="flex gap-2">
              <Link
                href={`/seller/products/${p.id}`}
                className="rounded-lg px-3 py-1.5 text-sm font-semibold ring-1 ring-neutral-300 hover:bg-neutral-50"
              >
                Edit
              </Link>
              <button
                onClick={() => {
                  if (confirm(`Delete "${p.title}"?`)) remove.mutate(p.id);
                }}
                className="rounded-lg px-3 py-1.5 text-sm font-semibold text-red-600 ring-1 ring-red-200 hover:bg-red-50"
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
