import type { Metadata } from "next";
import Link from "next/link";
import { Listing } from "@/components/Listing";
import { Stars } from "@/components/ui";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const shop = await catalogAdapter.shop(slug).catch(() => null);
  return {
    title: shop ? shop.name : "Shop",
    description: shop?.tagline ?? "A seller shop on the Souqly AI marketplace.",
  };
}

export default async function ShopPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let shop = null;
  try {
    shop = await catalogAdapter.shop(slug);
  } catch {
    /* handled below */
  }
  if (!shop) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-bold">Shop not found</p>
        <p className="mt-1 text-neutral-500">This shop may be pending approval or suspended.</p>
        <Link href="/" className="mt-4 inline-block font-semibold text-brand-700 hover:underline">
          ← Back to marketplace
        </Link>
      </div>
    );
  }
  return (
    <div className="py-6">
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
        <div className="flex flex-wrap items-center gap-4">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-3xl text-3xl font-extrabold text-white"
            style={{ backgroundColor: shop.brandColor }}
          >
            {shop.name.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-extrabold">{shop.name}</h1>
            <Stars rating={shop.rating} count={shop.reviewsCount} />
            <p className="mt-1 text-neutral-500">{shop.tagline}</p>
            <p className="mt-1 text-sm text-neutral-500">
              {shop.salesCount.toLocaleString()} sales · {shop.productsCount} products · Seller since{" "}
              {new Date(shop.createdAt).getFullYear()}
            </p>
          </div>
          <Link
            href={`/chat?shop=${shop.slug}`}
            className="rounded-xl bg-neutral-900 px-5 py-3 font-semibold text-white hover:bg-neutral-700"
          >
            ✨ Ask AI about this shop
          </Link>
        </div>
      </section>
      <div className="mt-6">
        <Listing initial={{ shop: slug }} />
      </div>
    </div>
  );
}
