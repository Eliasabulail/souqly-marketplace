"use client";

import Link from "next/link";
import { styles } from "./Header.styles";
import { useHeader } from "./useHeader";

export function Header() {
  const {
    q,
    setQ,
    onSearchSubmit,
    user,
    isSeller,
    isAdmin,
    count,
    showBadge,
    categoryLinks,
    onOpenCart,
    logout,
  } = useHeader();

  return (
    <header className={styles.root}>
      <div className={styles.bar}>
        <Link href="/" className={styles.logo} aria-label="Souqly home">
          Souq<span className={styles.logoAccent}>ly</span>
          <span className={styles.logoTag}>AI Marketplace</span>
        </Link>
        <form className={styles.searchForm} onSubmit={onSearchSubmit}>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            type="search"
            enterKeyHint="search"
            placeholder="Search products, sellers, gifts…"
            aria-label="Search products"
            className={styles.searchInput}
          />
          <button className={styles.searchButton} aria-label="Search">
            🔍
          </button>
        </form>
        <Link href="/chat" className={styles.askAiLink}>
          ✨ Ask AI
        </Link>
        <button onClick={onOpenCart} aria-label={`Open cart, ${count} items`} className={styles.cartButton}>
          🛒<span className={styles.cartLabel}>&nbsp;Cart</span>
          {showBadge && <span className={styles.cartBadge}>{count}</span>}
        </button>
        {user ? (
          <div className={styles.accountLinks}>
            <Link href="/account/orders" className={styles.accountLink}>
              Orders
            </Link>
            {isSeller && (
              <Link href="/seller" className={styles.accountLink}>
                Seller Center
              </Link>
            )}
            {isAdmin && (
              <Link href="/platform" className={styles.accountLink}>
                Platform
              </Link>
            )}
            <button onClick={logout} className={styles.logoutButton}>
              Log out
            </button>
          </div>
        ) : (
          <div className={styles.accountLinks}>
            <Link href="/sell" className={styles.accountLink}>
              Sell on Souqly
            </Link>
            <Link href="/login" className={styles.accountLink}>
              Log in
            </Link>
            <Link href="/signup" className={styles.signupLink}>
              Sign up
            </Link>
          </div>
        )}
      </div>
      <nav className={styles.categoryNav} aria-label="Categories">
        <div className={styles.categoryList}>
          {categoryLinks.map((c) => (
            <Link key={c.slug} href={c.href} className={styles.categoryLink}>
              {c.name}
            </Link>
          ))}
          <Link href="/search?sort=discount" className={styles.flashDealsLink}>
            ⚡ Flash Deals
          </Link>
          <Link href="/sell" className={styles.mobileCategoryLink}>
            🏪 Sell
          </Link>
          {!user && (
            <Link href="/login" className={styles.mobileCategoryLink}>
              👤 Log in
            </Link>
          )}
          {user && (
            <Link href="/account/orders" className={styles.mobileCategoryLink}>
              📦 Orders
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
