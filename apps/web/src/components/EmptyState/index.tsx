import { styles } from "./EmptyState.styles";
import type { EmptyStateProps } from "./EmptyState.types";

export function EmptyState({ emoji, title, children }: EmptyStateProps) {
  return (
    <div className={styles.root}>
      <div className={styles.emoji}>{emoji}</div>
      <h2 className={styles.title}>{title}</h2>
      {children && <div className={styles.body}>{children}</div>}
    </div>
  );
}
