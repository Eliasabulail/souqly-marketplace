import { styles } from "./Stars.styles";
import { useStars } from "./useStars";

export function Stars({ rating, count }: { rating: number; count?: number }) {
  const { hasRating, starsLabel, ratingLabel } = useStars(rating, count);
  if (!hasRating) return <span className={styles.empty}>No ratings yet</span>;
  return (
    <span className={styles.root}>
      {starsLabel}
      <span className={styles.meta}>{ratingLabel}</span>
    </span>
  );
}
