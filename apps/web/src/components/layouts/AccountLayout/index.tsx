"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { RequireLogin } from "@/components/RequireLogin";
import { styles } from "./AccountLayout.styles";
import { useAccountLayout } from "./useAccountLayout";

export function AccountLayout({ children }: { children: ReactNode }) {
  const { user, userLine, isSeller, tabs } = useAccountLayout();
  return (
    <div className={styles.root}>
      <h1 className={styles.title}>My account</h1>
      {user && <p className={styles.userLine}>{userLine}</p>}
      <nav className={styles.tabs} aria-label="Account">
        {tabs.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className={`${styles.tabLink} ${t.active ? styles.tabActive : styles.tabInactive}`}
          >
            {t.label}
          </Link>
        ))}
        {isSeller && (
          <Link href="/seller" className={styles.sellerLink}>
            🏪 Seller Center
          </Link>
        )}
      </nav>
      <div className={styles.content}>{user ? children : <RequireLogin what="see your account" />}</div>
    </div>
  );
}
