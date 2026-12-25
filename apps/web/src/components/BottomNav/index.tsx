"use client";

import Link from "next/link";
import { styles } from "./BottomNav.styles";
import { useBottomNav } from "./useBottomNav";

export function BottomNav() {
  const { hidden, items } = useBottomNav();
  if (hidden) return null;
  return (
    <nav
      aria-label="Primary"
      className={styles.root}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className={styles.grid}>
        {items.map((item) =>
          item.center ? (
            <Link
              key={item.label}
              href={item.href}
              aria-label="AI shopping assistant"
              className={styles.centerLink}
            >
              <span className={styles.centerIcon}>{item.icon}</span>
              <span className={styles.centerLabel}>{item.label}</span>
            </Link>
          ) : (
            <Link
              key={item.label}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={`${styles.tabLink} ${item.active ? styles.tabActive : styles.tabInactive}`}
            >
              <span className={styles.tabIcon}>
                {item.icon}
                {item.badge != null && item.badge > 0 && (
                  <span className={styles.tabBadge}>{item.badgeLabel}</span>
                )}
              </span>
              <span
                className={`${styles.tabLabel} ${item.active ? styles.tabLabelActive : styles.tabLabelInactive}`}
              >
                {item.label}
              </span>
              {item.active && <span className={styles.activeBar} />}
            </Link>
          ),
        )}
      </div>
    </nav>
  );
}
