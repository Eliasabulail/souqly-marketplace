import { catalogAdapter } from "@/lib/adapters/catalog.adapter";

/** Server-side data loader — no React hooks, so CategoriesScreen stays a
 *  Server Component. */
export async function getCategoriesScreenData() {
  const categories = await catalogAdapter.categories().catch(() => []);
  return { categories, isEmpty: categories.length === 0 };
}
