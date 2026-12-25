"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { ProductGrid } from "@/components/ProductCard";
import { EmptyState } from "@/components/ui";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export default function WishlistPage() {
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const wishlist = useQuery({
    queryKey: queryKeys.wishlist(token),
    queryFn: () => accountAdapter.wishlist(token!),
    enabled: Boolean(token),
  });
  const remove = useMutation({
    mutationFn: (productId: string) => accountAdapter.removeWishlist(token!, productId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.wishlist() }),
  });

  if (wishlist.isLoading) return <p className="py-10 text-center text-neutral-500">Loading wishlist…</p>;
  if (!wishlist.data?.length) {
    return (
      <EmptyState emoji="❤️" title="Wishlist is empty">
        <p>Tap the heart on any product to save it here.</p>
        <Link
          href="/"
          className="mt-4 inline-block rounded-xl bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700"
        >
          Discover products
        </Link>
      </EmptyState>
    );
  }
  return (
    <div>
      <ProductGrid products={wishlist.data} />
      <div className="mt-4 flex flex-wrap gap-2">
        {wishlist.data.map((p) => (
          <button
            key={p.id}
            onClick={() => remove.mutate(p.id)}
            className="rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-neutral-300 hover:bg-red-50 hover:text-red-700"
          >
            ✕ Remove {p.title.slice(0, 32)}…
          </button>
        ))}
      </div>
    </div>
  );
}
