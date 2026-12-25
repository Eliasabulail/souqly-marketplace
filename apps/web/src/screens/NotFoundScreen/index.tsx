import Link from "next/link";
import { styles } from "./NotFoundScreen.styles";

export function NotFoundScreen() {
  return (
    <section className={styles.root}>
      <p className={styles.emoji} aria-hidden>
        🧭
      </p>
      <h1 className={styles.title}>Page not found</h1>
      <p className={styles.text}>
        This page or product may have been removed. The AI assistant can help you find an alternative.
      </p>
      <div className={styles.actions}>
        <Link href="/" className={styles.homeLink}>
          Back to marketplace
        </Link>
        <Link href="/chat" className={styles.chatLink}>
          Ask the AI
        </Link>
      </div>
    </section>
  );
}
