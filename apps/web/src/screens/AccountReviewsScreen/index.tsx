"use client";

import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { Stars } from "@/components/Stars";
import { styles } from "./AccountReviewsScreen.styles";
import { useAccountReviewsScreen } from "./useAccountReviewsScreen";

export function AccountReviewsScreen() {
  const { isLoading, isEmpty, reviews } = useAccountReviewsScreen();
  if (isLoading) return <p className={styles.loadingText}>Loading reviews…</p>;
  if (isEmpty) {
    return (
      <EmptyState emoji="⭐" title="No reviews yet">
        <p>Reviews you write on product pages will show up here.</p>
        <Link href="/account/orders" className={styles.emptyLink}>
          See my orders
        </Link>
      </EmptyState>
    );
  }
  return (
    <ul className={styles.list}>
      {reviews.map((r) => (
        <li key={r.id} className={styles.card}>
          <p className={styles.productTitle}>{r.productTitle}</p>
          <div className={styles.ratingRow}>
            <Stars rating={r.rating} />
            {r.verified && <span className={styles.verifiedBadge}>Verified purchase</span>}
          </div>
          <p className={styles.reviewTitle}>{r.title}</p>
          <p className={styles.reviewBody}>{r.body}</p>
          <p className={styles.reviewDate}>{r.createdAtLabel}</p>
        </li>
      ))}
    </ul>
  );
}
