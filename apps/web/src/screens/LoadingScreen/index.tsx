import { styles } from "./LoadingScreen.styles";
import { useLoadingScreen } from "./useLoadingScreen";

/** Route-level loading UI: skeleton shell while the segment streams in. */
export function LoadingScreen() {
  const { keys } = useLoadingScreen();
  return (
    <div className={styles.root} aria-busy="true" aria-label="Loading">
      <div className={styles.titleSkeleton} />
      <div className={styles.subtitleSkeleton} />
      <div className={styles.grid}>
        {keys.map((i) => (
          <div key={i} className={styles.card}>
            <div className={styles.imageSkeleton} />
            <div className={styles.cardBody}>
              <div className={styles.cardTitleSkeleton} />
              <div className={styles.cardSubtitleSkeleton} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
