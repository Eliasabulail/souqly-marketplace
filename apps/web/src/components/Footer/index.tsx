"use client";

import Link from "next/link";
import { styles } from "./Footer.styles";
import { useFooter } from "./useFooter";

export function Footer() {
  const { isChatPage, categoryLinks } = useFooter();
  return (
    <footer className={`${styles.root} ${isChatPage ? styles.chatHidden : ""}`}>
      <div className={styles.grid}>
        <div>
          <p className={styles.logo}>
            Souq<span className={styles.logoAccent}>ly</span>
          </p>
          <p className={styles.tagline}>
            The AI marketplace: many sellers, one smart assistant that knows every stall.
          </p>
        </div>
        <div>
          <p className={styles.columnTitle}>Shop</p>
          <ul className={styles.linkList}>
            {categoryLinks.map((c) => (
              <li key={c.slug}>
                <Link className={styles.link} href={c.href}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className={styles.columnTitle}>Sell</p>
          <ul className={styles.linkList}>
            <li>
              <Link className={styles.link} href="/sell">
                Open a shop
              </Link>
            </li>
            <li>
              <Link className={styles.link} href="/seller">
                Seller Center
              </Link>
            </li>
            <li>
              <Link className={styles.link} href="/signup">
                Create account
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className={styles.columnTitle}>Payments</p>
          <ul className={styles.linkList}>
            <li>💳 Paddle — digital products</li>
            <li>💳 Stripe — cards (where available)</li>
            <li>💵 Cash on Delivery — physical products</li>
          </ul>
        </div>
      </div>
      <p className={styles.legal}>
        Souqly is a demo marketplace build. Prices in USD. Sellers are responsible for their listings and
        shipping.
      </p>
    </footer>
  );
}
