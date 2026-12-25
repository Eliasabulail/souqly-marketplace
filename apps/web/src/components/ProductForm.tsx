"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Product } from "@ai-store/shared";
import { inputCls, labelCls } from "@/components/ui";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

const GRADIENTS = [
  "from-orange-500 to-rose-500",
  "from-violet-500 to-fuchsia-500",
  "from-sky-500 to-teal-500",
  "from-emerald-500 to-green-600",
  "from-amber-500 to-orange-600",
  "from-pink-500 to-rose-600",
  "from-indigo-500 to-purple-600",
  "from-neutral-600 to-neutral-800",
];

export function ProductForm({ existing }: { existing?: Product }) {
  const router = useRouter();
  const token = useAuth((s) => s.token);
  const categories = useQuery({
    queryKey: queryKeys.categories(),
    queryFn: () => catalogAdapter.categories(),
  });
  const [keywords, setKeywords] = useState("");
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: existing?.title ?? "",
    description: existing?.description ?? "",
    categorySlug: existing?.categorySlug ?? "fashion-accessories",
    priceUsd: existing ? String(existing.priceCents / 100) : "",
    compareAtUsd: existing?.compareAtCents ? String(existing.compareAtCents / 100) : "",
    stock: existing?.stock ?? 100,
    emoji: existing?.emoji ?? "🛍️",
    gradient: existing?.gradient ?? GRADIENTS[0],
    isDigital: existing?.isDigital ?? false,
    deliveryDays: existing?.deliveryDays ?? 9,
    freeShipping: existing?.freeShipping ?? false,
    shippingUsd: existing ? String(existing.shippingCents / 100) : "2.99",
    tags: existing?.tags.join(", ") ?? "",
    personalize: (existing?.personalizationFields.length ?? 0) > 0,
  });

  const assist = useMutation({
    mutationFn: () =>
      sellerAdapter.listingAssist(token!, {
        keywords,
        categorySlug: form.categorySlug,
        priceUsd: form.priceUsd ? parseFloat(form.priceUsd) : undefined,
      }),
    onSuccess: (result) => {
      setForm((f) => ({
        ...f,
        title: result.title,
        description: result.description,
        tags: result.tags.join(", "),
      }));
      setAiNote(
        result.mode === "openrouter"
          ? "🤖 AI listing generated with OpenRouter — review and edit before saving."
          : "🤖 Demo listing generated from your keywords (set OPENROUTER_API_KEY for real AI copy) — review and edit before saving.",
      );
    },
    onError: (e) => setError(e instanceof Error ? e.message : "AI assist failed."),
  });

  const save = useMutation({
    mutationFn: () => {
      const body = {
        title: form.title,
        description: form.description,
        categorySlug: form.categorySlug,
        priceCents: Math.round(parseFloat(form.priceUsd) * 100),
        compareAtCents: form.compareAtUsd ? Math.round(parseFloat(form.compareAtUsd) * 100) : null,
        stock: Number(form.stock),
        emoji: form.emoji,
        gradient: form.gradient,
        isDigital: form.isDigital,
        deliveryDays: form.isDigital ? 0 : Number(form.deliveryDays),
        freeShipping: form.freeShipping,
        shippingCents:
          form.isDigital || form.freeShipping ? 0 : Math.round(parseFloat(form.shippingUsd || "0") * 100),
        attributes: existing?.attributes ?? {},
        personalizationFields: form.personalize
          ? [
              {
                key: "name",
                label: "Name to print",
                type: "text",
                required: true,
                placeholder: "e.g. Sofia",
                maxLength: 30,
              },
              {
                key: "message",
                label: "Your message",
                type: "textarea",
                required: false,
                placeholder: "Write something from the heart…",
                maxLength: 200,
              },
            ]
          : [],
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };
      return existing
        ? sellerAdapter.updateProduct(token!, existing.id, body)
        : sellerAdapter.createProduct(token!, body);
    },
    onSuccess: () => router.push("/seller/products"),
    onError: (e) => setError(e instanceof Error ? e.message : "Could not save product."),
  });

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        save.mutate();
      }}
    >
      {/* AI listing assistant */}
      <section className="rounded-3xl bg-neutral-900 p-5 text-white shadow-sm">
        <h2 className="font-extrabold">🤖 AI listing assistant</h2>
        <p className="mt-1 text-sm text-neutral-300">
          Type keywords, get a title, description and tags. Edit anything before saving.
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            className="flex-1 rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-2.5 text-sm text-white outline-none placeholder:text-neutral-500"
            placeholder="e.g. handmade olive wood serving board palestine gift"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
          />
          <button
            type="button"
            disabled={assist.isPending || keywords.trim().length < 3}
            onClick={() => assist.mutate()}
            className="rounded-xl bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {assist.isPending ? "Writing…" : "✨ Generate listing"}
          </button>
        </div>
        {aiNote && <p className="mt-3 rounded-xl bg-white/10 px-3 py-2 text-sm">{aiNote}</p>}
      </section>

      <section className="space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <div>
          <label className={labelCls}>Title *</label>
          <input
            required
            className={inputCls}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>Description *</label>
          <textarea
            required
            rows={4}
            className={inputCls}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>Category</label>
            <select
              className={inputCls}
              value={form.categorySlug}
              onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}
            >
              {(categories.data ?? []).map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.emoji} {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Price (USD) *</label>
            <input
              required
              type="number"
              step="0.01"
              min="0.01"
              className={inputCls}
              value={form.priceUsd}
              onChange={(e) => setForm({ ...form, priceUsd: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Compare-at price (USD)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              className={inputCls}
              value={form.compareAtUsd}
              onChange={(e) => setForm({ ...form, compareAtUsd: e.target.value })}
              placeholder="Optional"
            />
          </div>
          <div>
            <label className={labelCls}>Stock</label>
            <input
              type="number"
              min="0"
              className={inputCls}
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className={labelCls}>Emoji (image placeholder)</label>
            <input
              className={inputCls}
              maxLength={8}
              value={form.emoji}
              onChange={(e) => setForm({ ...form, emoji: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Card color</label>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {GRADIENTS.map((g) => (
                <button
                  key={g}
                  type="button"
                  aria-label={g}
                  onClick={() => setForm({ ...form, gradient: g })}
                  className={`h-8 w-8 rounded-lg bg-gradient-to-br ${g} ${form.gradient === g ? "ring-2 ring-neutral-900 ring-offset-2" : ""}`}
                />
              ))}
            </div>
          </div>
        </div>
        <div>
          <label className={labelCls}>Tags (comma separated — helps AI search)</label>
          <input
            className={inputCls}
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            placeholder="gift, handmade, wedding"
          />
        </div>
      </section>

      <section className="space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <h2 className="font-extrabold">Delivery & payment type</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setForm({ ...form, isDigital: false })}
            className={`rounded-2xl p-4 text-left ring-1 ${!form.isDigital ? "bg-brand-50 ring-2 ring-brand-500" : "ring-neutral-200 hover:bg-neutral-50"}`}
          >
            <p className="font-bold">📦 Physical product</p>
            <p className="mt-1 text-sm text-neutral-500">
              Ships to the buyer. Paid by Stripe or Cash on Delivery.
            </p>
          </button>
          <button
            type="button"
            onClick={() => setForm({ ...form, isDigital: true })}
            className={`rounded-2xl p-4 text-left ring-1 ${form.isDigital ? "bg-brand-50 ring-2 ring-brand-500" : "ring-neutral-200 hover:bg-neutral-50"}`}
          >
            <p className="font-bold">⚡ Digital product</p>
            <p className="mt-1 text-sm text-neutral-500">
              Instant download. Paid by Paddle or Stripe (no COD).
            </p>
          </button>
        </div>
        {!form.isDigital && (
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className={labelCls}>Delivery days</label>
              <input
                type="number"
                min="1"
                max="90"
                className={inputCls}
                value={form.deliveryDays}
                onChange={(e) => setForm({ ...form, deliveryDays: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelCls}>Shipping (USD)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className={inputCls}
                value={form.shippingUsd}
                disabled={form.freeShipping}
                onChange={(e) => setForm({ ...form, shippingUsd: e.target.value })}
              />
            </div>
            <label className="flex items-end gap-2 pb-2.5 text-sm font-medium">
              <input
                type="checkbox"
                checked={form.freeShipping}
                onChange={(e) => setForm({ ...form, freeShipping: e.target.checked })}
              />
              Free shipping
            </label>
          </div>
        )}
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={form.personalize}
            onChange={(e) => setForm({ ...form, personalize: e.target.checked })}
          />
          Personalizable (buyer adds name + message)
        </label>
      </section>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <button
        disabled={save.isPending}
        className="w-full rounded-xl bg-brand-600 py-3.5 text-lg font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
      >
        {save.isPending ? "Saving…" : existing ? "Save changes" : "Publish product"}
      </button>
    </form>
  );
}
