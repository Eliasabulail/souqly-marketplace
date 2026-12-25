import type { Metadata } from "next";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";

/** Server-side data loader — no React hooks, so CategoryScreen stays a
 *  Server Component. */
export async function getCategoryScreenData(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  let category = null;
  try {
    category = await catalogAdapter.category(slug);
  } catch {
    /* listing still works */
  }
  return {
    category,
    title: category ? `${category.emoji} ${category.name}` : "Category",
    initial: { category: slug },
  };
}

export async function getCategoryMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await catalogAdapter.category(slug).catch(() => null);
  return {
    title: category ? category.name : "Category",
    description: category?.description ?? "Browse this category across every Souqly seller.",
  };
}
