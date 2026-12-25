"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { EmptyState, StatusBadge } from "@/components/ui";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export default function DisputesPage() {
  const token = useAuth((s) => s.token);
  const disputes = useQuery({
    queryKey: queryKeys.myDisputes(token),
    queryFn: () => accountAdapter.myDisputes(token!),
    enabled: Boolean(token),
  });
  if (disputes.isLoading) return <p className="py-10 text-center text-neutral-500">Loading disputes…</p>;
  if (!disputes.data?.length) {
    return (
      <EmptyState emoji="⚖️" title="No disputes">
        <p>
          Something wrong with an order? Open a dispute from the order page and the platform team will review
          it.
        </p>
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
      {disputes.data.map((d) => (
        <li key={d.id} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-bold">{d.reason}</p>
            <StatusBadge status={d.status} />
          </div>
          <p className="mt-1 text-sm text-neutral-500">
            {d.shopName} · Order {d.orderId} · {new Date(d.createdAt).toLocaleDateString()}
          </p>
          <p className="mt-2 text-sm text-neutral-700">{d.description}</p>
          {d.resolutionNote && (
            <p className="mt-2 rounded-xl bg-neutral-50 px-3 py-2 text-sm">
              <span className="font-semibold">Platform decision:</span> {d.resolutionNote}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
