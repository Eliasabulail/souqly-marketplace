/** Placeholder cards while a product grid loads — keeps layout stable.
 *  Pure function (no React hooks), so the skeleton stays a Server Component. */
export function useProductGridSkeleton(count: number) {
  return { keys: Array.from({ length: count }, (_, i) => i) };
}
