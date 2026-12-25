"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { EmptyState, inputCls, labelCls } from "@/components/ui";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export default function SellerPromotionsPage() {
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ code: "", percentOff: 10, description: "" });
  const [notice, setNotice] = useState<string | null>(null);

  const coupons = useQuery({
    queryKey: queryKeys.sellerCoupons(token),
    queryFn: () => sellerAdapter.coupons(token!),
    enabled: Boolean(token),
  });
  const create = useMutation({
    mutationFn: () => sellerAdapter.createCoupon(token!, form),
    onSuccess: (c) => {
      setNotice(`Coupon ${c.code} created — buyers get ${c.percentOff}% off your products.`);
      setForm({ code: "", percentOff: 10, description: "" });
      queryClient.invalidateQueries({ queryKey: queryKeys.sellerCoupons() });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : "Could not create coupon."),
  });
  const remove = useMutation({
    mutationFn: (id: string) => sellerAdapter.deleteCoupon(token!, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.sellerCoupons() }),
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="h-fit rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <h2 className="font-extrabold">🎟️ Create a coupon for your shop</h2>
        <p className="mt-1 text-sm text-neutral-500">
          Discount comes out of your subtotal before commission. Share the code anywhere.
        </p>
        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setNotice(null);
            create.mutate();
          }}
        >
          <div>
            <label className={labelCls}>Code</label>
            <input
              required
              className={inputCls}
              value={form.code}
              placeholder="e.g. SUMMER20"
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            />
          </div>
          <div>
            <label className={labelCls}>Percent off</label>
            <input
              required
              type="number"
              min={1}
              max={90}
              className={inputCls}
              value={form.percentOff}
              onChange={(e) => setForm({ ...form, percentOff: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className={labelCls}>Description</label>
            <input
              className={inputCls}
              value={form.description}
              placeholder="20% off everything in my shop"
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          {notice && (
            <p className="rounded-xl bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">{notice}</p>
          )}
          <button
            disabled={create.isPending}
            className="w-full rounded-xl bg-brand-600 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            Create coupon
          </button>
        </form>
        <div className="mt-5 rounded-2xl bg-brand-50 p-4 text-sm text-brand-700">
          ⚡ Flash deals: set a compare-at price on a product and it appears in Flash Deals automatically,
          sorted by discount.
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-extrabold">Your coupons</h2>
        {coupons.data?.length === 0 && (
          <EmptyState emoji="🎟️" title="No coupons yet">
            <p>Create one to boost sales — buyers love a code.</p>
          </EmptyState>
        )}
        <div className="space-y-3">
          {(coupons.data ?? []).map((c) => (
            <article
              key={c.id}
              className="flex items-center gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-2xl">
                🎟️
              </div>
              <div className="flex-1">
                <p className="font-extrabold tracking-wide">
                  {c.code} <span className="text-brand-700">−{c.percentOff}%</span>
                </p>
                <p className="text-sm text-neutral-500">{c.description || "Shop coupon"}</p>
              </div>
              <button
                onClick={() => remove.mutate(c.id)}
                className="rounded-lg px-3 py-1.5 text-sm font-semibold text-red-600 ring-1 ring-red-200 hover:bg-red-50"
              >
                Delete
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
