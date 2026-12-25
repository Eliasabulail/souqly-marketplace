"use client";

import { StatusBadge } from "@/components/StatusBadge";
import { styles } from "./SellerEarningsScreen.styles";
import { useSellerEarningsScreen } from "./useSellerEarningsScreen";

export function SellerEarningsScreen() {
  const { isLoading, earnings, cards, notice, requestDisabled, requestLabel, onRequestPayout } =
    useSellerEarningsScreen();

  if (isLoading) return <p className={styles.loadingText}>Loading earnings…</p>;
  if (!earnings) return <p className={styles.loadingText}>No shop found.</p>;

  return (
    <div className={styles.root}>
      <div className={styles.cardsGrid}>
        {cards.map((c) => (
          <div key={c.label} className={styles.statCard}>
            <p className={styles.statIcon}>{c.icon}</p>
            <p className={styles.statValue}>{c.value}</p>
            <p className={styles.statLabel}>{c.label}</p>
            <p className={styles.statHint}>{c.hint}</p>
          </div>
        ))}
      </div>

      <section className={styles.statCard}>
        <h2 className={styles.panelTitle}>Payouts</h2>
        <p className={styles.payoutNote}>{earnings.payoutMethodNote}</p>
        {notice && <p className={styles.noticeText}>{notice}</p>}
        <button onClick={onRequestPayout} disabled={requestDisabled} className={styles.requestButton}>
          {requestLabel}
        </button>
        <div className={styles.payoutList}>
          {earnings.payouts.length === 0 && <p className={styles.emptyText}>No payouts yet.</p>}
          {earnings.payouts.map((p) => (
            <div key={p.id} className={styles.payoutRow}>
              <div>
                <p className={styles.payoutAmount}>{p.amountLabel}</p>
                <p className={styles.emptyText}>{p.note}</p>
                <p className={styles.payoutDate}>{p.createdAtLabel}</p>
              </div>
              <StatusBadge status={p.status} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
