"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { inputCls, labelCls } from "@/components/ui";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export default function SellerSettingsPage() {
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const shop = useQuery({
    queryKey: queryKeys.myShop(token),
    queryFn: () => sellerAdapter.myShop(token!),
    enabled: Boolean(token),
    retry: false,
  });
  const [form, setForm] = useState({ name: "", slug: "", tagline: "", brandColor: "#ea580c" });
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (shop.data) {
      setForm({
        name: shop.data.name,
        slug: shop.data.slug,
        tagline: shop.data.tagline,
        brandColor: shop.data.brandColor,
      });
    }
  }, [shop.data]);

  const save = useMutation({
    mutationFn: () => sellerAdapter.updateShop(token!, form),
    onSuccess: () => {
      setNotice("Shop settings saved.");
      queryClient.invalidateQueries({ queryKey: queryKeys.myShop() });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : "Save failed."),
  });

  if (shop.isLoading) return <p className="py-10 text-center text-neutral-500">Loading shop…</p>;
  if (!shop.data) return <p className="py-10 text-center text-neutral-500">No shop found.</p>;

  return (
    <form
      className="mx-auto max-w-xl space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5"
      onSubmit={(e) => {
        e.preventDefault();
        setNotice(null);
        save.mutate();
      }}
    >
      <h2 className="text-lg font-extrabold">Shop settings</h2>
      <div>
        <label className={labelCls}>Shop name</label>
        <input
          required
          className={inputCls}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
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
          maxLength={160}
          value={form.tagline}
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
      {notice && <p className="rounded-xl bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">{notice}</p>}
      <button
        disabled={save.isPending}
        className="w-full rounded-xl bg-brand-600 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
      >
        Save settings
      </button>
    </form>
  );
}
