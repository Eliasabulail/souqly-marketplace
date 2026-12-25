import { styles } from "./OrderProgress.styles";
import type { OrderProgressProps } from "./OrderProgress.types";
import { useOrderProgress } from "./useOrderProgress";

export function OrderProgress({ sub }: OrderProgressProps) {
  const { visible, steps, statusLabel } = useOrderProgress(sub);
  if (!visible) return null;
  return (
    <div className={styles.root}>
      {steps.map((step) => (
        <div key={step.key} className={styles.stepWrap}>
          <div className={`${styles.stepBar} ${step.done ? styles.stepDone : styles.stepTodo}`} />
        </div>
      ))}
      <span className={styles.statusLabel}>{statusLabel}</span>
    </div>
  );
}
