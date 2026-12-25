/** Derived display labels for Stars. Pure function (no React hooks),
 *  so Stars stays a Server Component. */
export function useStars(rating: number, count?: number) {
  return {
    hasRating: Boolean(rating),
    starsLabel: "★".repeat(Math.max(1, Math.round(rating))),
    ratingLabel: `${rating.toFixed(1)}${count != null ? ` (${count.toLocaleString()})` : ""}`,
  };
}
