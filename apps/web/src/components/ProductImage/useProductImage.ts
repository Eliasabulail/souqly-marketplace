/** Product imagery: real photo when the listing has one, otherwise the
 *  gradient + emoji placeholder. Pure function (no React hooks), so
 *  ProductImage stays a Server Component. */
export function useProductImage(imageUrl?: string | null) {
  return { hasImage: Boolean(imageUrl), src: imageUrl ?? undefined };
}
