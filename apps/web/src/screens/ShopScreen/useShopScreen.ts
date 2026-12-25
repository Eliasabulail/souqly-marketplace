import type { Metadata } from "next";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";

/** Server-side data loader — no React hooks, so ShopScreen stays a
 *  Server Component. */
export async function getShopScreenData(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  let shop = null;
  try {
    shop = await catalogAdapter.shop(slug);
  } catch {
    /* handled below */
  }
  return {
    shop: shop ? { ...shop, initial: shop.name.charAt(0) } : null,
    initial: { shop: slug },
  };
}

export async function getShopMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const shop = await catalogAdapter.shop(slug).catch(() => null);
  return {
    title: shop ? shop.name : "Shop",
    description: shop?.tagline ?? "A seller shop on the Souqly AI marketplace.",
  };
}
