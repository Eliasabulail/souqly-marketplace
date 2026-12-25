import { catalogAdapter } from "@/lib/adapters/catalog.adapter";

/** Dynamic shell + 60s fetch data cache (see lib/http): never serves an
 *  empty catalog baked at build time. Server-side data loader — no React
 *  hooks, so HomeScreen stays a Server Component. */
async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch {
    return fallback;
  }
}

export async function getHomeScreenData() {
  const [categories, deals, recommended, shops] = await Promise.all([
    safe(() => catalogAdapter.categories(), []),
    safe(() => catalogAdapter.deals(12), []),
    safe(() => catalogAdapter.recommendations(undefined, 12), []),
    safe(() => catalogAdapter.shops(), []),
  ]);
  return {
    categories,
    deals,
    recommended,
    shops: shops.map((shop) => ({ ...shop, initial: shop.name.charAt(0) })),
  };
}
