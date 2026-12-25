"use client";

import { styles } from "./Countdown.styles";
import { useCountdown } from "./useCountdown";

export function Countdown() {
  const { label } = useCountdown();
  return <span className={styles.root}>{label}</span>;
}
