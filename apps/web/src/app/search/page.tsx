import type { Metadata } from "next";
import { Listing } from "@/components/Listing";

export const metadata: Metadata = {
  title: "Search the marketplace",
  description: "Search products from every seller on Souqly, with filters for price, rating and delivery.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string; category?: string }>;
}) {
  const { q, sort, category } = await searchParams;
  return (
    <div className="py-6">
      <h1 className="text-2xl font-extrabold sm:text-3xl">
        {q ? `Results for “${q}”` : sort === "discount" ? "⚡ Flash Deals" : "Search the marketplace"}
      </h1>
      <p className="mt-1 text-neutral-500">
        Searching every seller. Semantic AI search ready — try natural words.
      </p>
      <div className="mt-5">
        <Listing initial={{ q, sort, category }} />
      </div>
    </div>
  );
}
