/** Server-side data loader — no React hooks, so SearchScreen stays a
 *  Server Component. */
export async function getSearchScreenData(
  searchParams: Promise<{ q?: string; sort?: string; category?: string }>,
) {
  const { q, sort, category } = await searchParams;
  return {
    title: q ? `Results for “${q}”` : sort === "discount" ? "⚡ Flash Deals" : "Search the marketplace",
    initial: { q, sort, category },
  };
}
