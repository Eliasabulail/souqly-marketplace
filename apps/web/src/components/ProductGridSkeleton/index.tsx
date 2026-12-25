import { styles } from "./ProductGridSkeleton.styles";
import { useProductGridSkeleton } from "./useProductGridSkeleton";

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  const { keys } = useProductGridSkeleton(count);
  return (
    <div className={styles.grid} aria-hidden>
      {keys.map((i) => (
        <div key={i} className={styles.card}>
          <div className={styles.imageSkeleton} />
          <div className={styles.body}>
            <div className={styles.titleSkeleton} />
            <div className={styles.subtitleSkeleton} />
            <div className={styles.priceSkeleton} />
            <div className={styles.buttonSkeleton} />
          </div>
        </div>
      ))}
    </div>
  );
}
