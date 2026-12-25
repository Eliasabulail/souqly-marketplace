import type { Metadata } from "next";
import Link from "next/link";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse every Souqly seller by category, or let the AI search them all at once.",
};

/** Category index — the mobile bottom-nav "Categories" destination. */
export default async function CategoriesPage() {
  const categories = await catalogAdapter.categories().catch(() => []);
  return (
    <div className="py-4 sm:py-6">
      <h1 className="text-xl font-extrabold sm:text-3xl">🗂️ Categories</h1>
      <p className="mt-1 text-sm text-neutral-500 sm:text-base">
        Browse every seller by category — or let the AI search them all at once.
      </p>

      <Link
        href="/search?sort=discount"
        className="mt-4 flex min-h-[56px] items-center justify-between rounded-2xl bg-gradient-to-r from-red-600 to-brand-600 px-4 py-3 font-bold text-white shadow-sm transition active:scale-[0.99]"
      >
        <span>⚡ Flash Deals</span>
        <span aria-hidden>→</span>
      </Link>
      <Link
        href="/chat"
        className="mt-3 flex min-h-[56px] items-center justify-between rounded-2xl bg-neutral-900 px-4 py-3 font-bold text-white shadow-sm transition active:scale-[0.99]"
      >
        <span>✨ Ask the AI instead</span>
        <span aria-hidden>→</span>
      </Link>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/category/${c.slug}`}
            className="flex min-h-[112px] flex-col items-center justify-center rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-black/5 transition hover:shadow-md active:scale-[0.98]"
          >
            <span className="text-4xl">{c.emoji}</span>
            <span className="mt-2 text-sm font-bold leading-tight">{c.name}</span>
            <span className="mt-1 line-clamp-2 text-xs text-neutral-500">{c.description}</span>
          </Link>
        ))}
      </div>
      {categories.length === 0 && (
        <p className="py-10 text-center text-neutral-500">
          Categories unavailable — is the API running on port 3001?
        </p>
      )}
    </div>
  );
}
