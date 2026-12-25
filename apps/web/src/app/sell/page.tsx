"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { inputCls, labelCls } from "@/components/ui";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

/** Become a seller: pitch + create-shop form (shop starts pending approval). */
export default function SellPage() {
  const router = useRouter();
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const [form, setForm] = useState({ name: "", slug: "", tagline: "", brandColor: "#ea580c" });
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState(false);

  const myShop = useQuery({
    queryKey: queryKeys.myShop(token),
    queryFn: () => sellerAdapter.myShop(token!),
    enabled: Boolean(token && user?.roles.includes("seller")),
    retry: false,
  });

  const create = useMutation({
    mutationFn: () => sellerAdapter.createShop(token!, form),
    onSuccess: () => setCreated(true),
    onError: (e) => setError(e instanceof Error ? e.message : "Could not create shop."),
  });

  return (
    <div className="py-8">
      <section className="rounded-3xl bg-gradient-to-br from-neutral-900 to-neutral-700 px-6 py-12 text-center text-white">
        <h1 className="mx-auto max-w-2xl text-3xl font-extrabold sm:text-4xl">
          Sell on Souqly — the AI marketplace
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-neutral-300">
          List products next to other sellers, let the AI shopping agent bring you buyers, and accept Cash on
          Delivery without building anything yourself.
        </p>
        <div className="mx-auto mt-8 grid max-w-3xl gap-3 text-left sm:grid-cols-3">
          {[
            {
              icon: "🤖",
              title: "AI listing assistant",
              body: "Keywords in, title + description + tags out. List in a minute.",
            },
            {
              icon: "💰",
              title: "Flat 10% commission",
              body: "No listing fees, no subscription. You earn the sale minus commission.",
            },
            {
              icon: "💵",
              title: "COD built in",
              body: "Confirm, ship, collect cash. Earnings credited on delivery.",
            },
          ].map((f) => (
            <div key={f.title} className="rounded-2xl bg-white/10 p-4">
              <div className="text-3xl">{f.icon}</div>
              <p className="mt-2 font-bold">{f.title}</p>
              <p className="mt-1 text-sm text-neutral-300">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-8 max-w-xl rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
        {!user ? (
          <div className="text-center">
            <h2 className="text-xl font-extrabold">Create a seller account first</h2>
            <p className="mt-1 text-sm text-neutral-500">One account buys and sells.</p>
            <Link
              href="/signup?type=seller"
              className="mt-4 inline-block rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700"
            >
              Create seller account
            </Link>
            <p className="mt-3 text-sm text-neutral-500">
              Already registered?{" "}
              <Link href="/login" className="font-semibold text-brand-700 hover:underline">
                Log in
              </Link>
            </p>
          </div>
        ) : created ? (
          <div className="text-center">
            <div className="text-5xl">🎉</div>
            <h2 className="mt-3 text-xl font-extrabold">Shop created — pending approval</h2>
            <p className="mt-1 text-sm text-neutral-500">
              The platform admin approves new shops (demo: log in as admin@demo.souqly.app → Platform → Shops
              → Approve). Meanwhile, add your first products in the Seller Center.
            </p>
            <button
              onClick={() => router.push("/seller")}
              className="mt-4 rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700"
            >
              Go to Seller Center
            </button>
          </div>
        ) : myShop.data ? (
          <div className="text-center">
            <h2 className="text-xl font-extrabold">You already run {myShop.data.name}</h2>
            <p className="mt-1 text-sm text-neutral-500">Status: {myShop.data.status}</p>
            <Link
              href="/seller"
              className="mt-4 inline-block rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700"
            >
              Open Seller Center
            </Link>
          </div>
        ) : (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setError(null);
              create.mutate();
            }}
          >
            <h2 className="text-xl font-extrabold">Open your shop</h2>
            <div>
              <label className={labelCls}>Shop name</label>
              <input
                required
                className={inputCls}
                value={form.name}
                placeholder="e.g. Ramallah Crafts"
                onChange={(e) =>
                  setForm({
                    ...form,
                    name: e.target.value,
                    slug:
                      form.slug ||
                      e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/^-|-$/g, ""),
                  })
                }
              />
            </div>
            <div>
              <label className={labelCls}>Shop URL</label>
              <div className="flex items-center gap-1 text-sm text-neutral-500">
                souqly.app/shop/
                <input
                  required
                  className={inputCls}
                  value={form.slug}
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase() })}
                />
              </div>
            </div>
            <div>
              <label className={labelCls}>Tagline</label>
              <input
                className={inputCls}
                value={form.tagline}
                maxLength={160}
                placeholder="What makes your shop special?"
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Brand color</label>
              <input
                type="color"
                className="h-10 w-20 cursor-pointer rounded-lg border border-neutral-300"
                value={form.brandColor}
                onChange={(e) => setForm({ ...form, brandColor: e.target.value })}
              />
            </div>
            {error && <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</p>}
            <button
              disabled={create.isPending}
              className="w-full rounded-xl bg-brand-600 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
            >
              {create.isPending ? "Creating shop…" : "Create shop"}
            </button>
            <p className="text-xs text-neutral-500">
              New shops start pending platform approval. Commission is 10% per sale; payouts are manual in
              phase 1.
            </p>
          </form>
        )}
      </section>
    </div>
  );
}
