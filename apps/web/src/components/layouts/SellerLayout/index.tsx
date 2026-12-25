"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { RequireLogin } from "@/components/RequireLogin";
import { StatusBadge } from "@/components/StatusBadge";
import { styles } from "./SellerLayout.styles";
import { useSellerLayout } from "./useSellerLayout";

export function SellerLayout({ children }: { children: ReactNode }) {
  const { user, isSeller, shop, tabs } = useSellerLayout();

  if (!user) {
    return (
      <div className={styles.loginWrap}>
        <RequireLogin what="open the Seller Center" />
      </div>
    );
  }
  if (!isSeller) {
    return (
      <div className={styles.notSeller}>
        <p className={styles.notSellerTitle}>You're not a seller yet</p>
        <p className={styles.mutedText}>Open a shop to start selling on the marketplace.</p>
        <Link href="/sell" className={styles.openShopLink}>
          Open a shop
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <div className={styles.headerRow}>
        <h1 className={styles.title}>🏪 Seller Center</h1>
        {shop && (
          <>
            <span className={styles.shopName}>{shop.name}</span>
            <StatusBadge status={shop.status} />
            <Link href={shop.href} className={styles.viewShopLink}>
              View public shop →
            </Link>
          </>
        )}
      </div>
      {shop?.status === "pending" && (
        <p className={styles.pendingNote}>
          ⏳ Your shop is pending platform approval — products won't appear to buyers until an admin approves
          it (demo: admin@demo.souqly.app → Platform → Shops).
        </p>
      )}
      {shop?.status === "suspended" && (
        <p className={styles.suspendedNote}>
          🚫 Your shop is suspended by the platform. Contact support to appeal.
        </p>
      )}
      <nav className={styles.tabs} aria-label="Seller Center">
        {tabs.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className={`${styles.tabLink} ${t.active ? styles.tabActive : styles.tabInactive}`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <div className={styles.content}>{children}</div>
    </div>
  );
}
