"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { EmptyState, Stars } from "@/components/ui";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export default function ReviewsPage() {
  const token = useAuth((s) => s.token);
  const reviews = useQuery({
    queryKey: queryKeys.myReviews(token),
    queryFn: () => accountAdapter.myReviews(token!),
    enabled: Boolean(token),
  });
  if (reviews.isLoading) return <p className="py-10 text-center text-neutral-500">Loading reviews…</p>;
  if (!reviews.data?.length) {
    return (
      <EmptyState emoji="⭐" title="No reviews yet">
        <p>Reviews you write on product pages will show up here.</p>
        <Link
          href="/account/orders"
          className="mt-4 inline-block rounded-xl bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700"
        >
          See my orders
        </Link>
      </EmptyState>
    );
  }
  return (
    <ul className="space-y-4">
      {reviews.data.map((r) => (
        <li key={r.id} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5">
          <p className="text-sm text-neutral-500">{r.productTitle}</p>
          <div className="mt-1 flex items-center gap-2">
            <Stars rating={r.rating} />
            {r.verified && (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                Verified purchase
              </span>
            )}
          </div>
          <p className="mt-1 font-bold">{r.title}</p>
          <p className="text-sm text-neutral-600">{r.body}</p>
          <p className="mt-1 text-xs text-neutral-400">{new Date(r.createdAt).toLocaleDateString()}</p>
        </li>
      ))}
    </ul>
  );
}
