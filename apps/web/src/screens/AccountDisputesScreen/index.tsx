"use client";

import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { styles } from "./AccountDisputesScreen.styles";
import { useAccountDisputesScreen } from "./useAccountDisputesScreen";

export function AccountDisputesScreen() {
  const { isLoading, isEmpty, disputes } = useAccountDisputesScreen();
  if (isLoading) return <p className={styles.loadingText}>Loading disputes…</p>;
  if (isEmpty) {
    return (
      <EmptyState emoji="⚖️" title="No disputes">
        <p>
          Something wrong with an order? Open a dispute from the order page and the platform team will review
          it.
        </p>
        <Link href="/account/orders" className={styles.emptyLink}>
          See my orders
        </Link>
      </EmptyState>
    );
  }
  return (
    <ul className={styles.list}>
      {disputes.map((d) => (
        <li key={d.id} className={styles.card}>
          <div className={styles.cardHeader}>
            <p className={styles.reason}>{d.reason}</p>
            <StatusBadge status={d.status} />
          </div>
          <p className={styles.meta}>
            {d.shopName} · Order {d.orderId} · {d.createdAtLabel}
          </p>
          <p className={styles.description}>{d.description}</p>
          {d.resolutionNote && (
            <p className={styles.decision}>
              <span className={styles.decisionLabel}>Platform decision:</span> {d.resolutionNote}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
