"use client";

import Link from "next/link";
import { styles } from "./ErrorScreen.styles";
import type { ErrorScreenProps } from "./ErrorScreen.types";
import { useErrorScreen } from "./useErrorScreen";

/** Route-level error boundary. Keeps the shell (header/nav) alive. */
export function ErrorScreen({ error, reset }: ErrorScreenProps) {
  useErrorScreen(error);
  return (
    <section className={styles.root}>
      <h1 className={styles.title}>Something went wrong</h1>
      <p className={styles.text}>This page hit a problem loading. Your cart is saved on this device.</p>
      <div className={styles.actions}>
        <button type="button" onClick={reset} className={styles.retryButton}>
          Try again
        </button>
        <Link href="/" className={styles.homeLink}>
          Back to marketplace
        </Link>
      </div>
    </section>
  );
}
