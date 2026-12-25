import type { Metadata } from "next";
import { Listing } from "@/components/Listing";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = await catalogAdapter.category(slug).catch(() => null);
  return {
    title: category ? category.name : "Category",
    description: category?.description ?? "Browse this category across every Souqly seller.",
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let category = null;
  try {
    category = await catalogAdapter.category(slug);
  } catch {
    /* listing still works */
  }
  return (
    <div className="py-6">
      <h1 className="text-2xl font-extrabold sm:text-3xl">
        {category ? `${category.emoji} ${category.name}` : "Category"}
      </h1>
      {category && <p className="mt-1 text-neutral-500">{category.description}</p>}
      <div className="mt-5">
        <Listing initial={{ category: slug }} />
      </div>
    </div>
  );
}
