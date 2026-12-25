"use client";

import Link from "next/link";
import { formInput, formLabel } from "@/components/shared/form.styles";
import { styles } from "./SellScreen.styles";
import { useSellScreen } from "./useSellScreen";

/** Become a seller: pitch + create-shop form (shop starts pending approval). */
export function SellScreen() {
  const {
    user,
    form,
    setFormField,
    onNameChange,
    features,
    created,
    myShop,
    error,
    isPending,
    submitLabel,
    onSubmit,
    onGoSellerCenter,
  } = useSellScreen();

  return (
    <div className={styles.root}>
      <section className={styles.hero}>
        <h1 className={styles.heroTitle}>Sell on Souqly — the AI marketplace</h1>
        <p className={styles.heroText}>
          List products next to other sellers, let the AI shopping agent bring you buyers, and accept Cash on
          Delivery without building anything yourself.
        </p>
        <div className={styles.featureGrid}>
          {features.map((f) => (
            <div key={f.title} className={styles.featureCard}>
              <div className={styles.featureIcon}>{f.icon}</div>
              <p className={styles.featureTitle}>{f.title}</p>
              <p className={styles.featureBody}>{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.panel}>
        {!user ? (
          <div className={styles.centered}>
            <h2 className={styles.panelTitle}>Create a seller account first</h2>
            <p className={styles.panelText}>One account buys and sells.</p>
            <Link href="/signup?type=seller" className={styles.primaryLink}>
              Create seller account
            </Link>
            <p className={styles.switchText}>
              Already registered?{" "}
              <Link href="/login" className={styles.switchLink}>
                Log in
              </Link>
            </p>
          </div>
        ) : created ? (
          <div className={styles.centered}>
            <div className={styles.createdEmoji}>🎉</div>
            <h2 className={styles.createdTitle}>Shop created — pending approval</h2>
            <p className={styles.panelText}>
              The platform admin approves new shops (demo: log in as admin@demo.souqly.app → Platform → Shops
              → Approve). Meanwhile, add your first products in the Seller Center.
            </p>
            <button onClick={onGoSellerCenter} className={styles.sellerCenterButton}>
              Go to Seller Center
            </button>
          </div>
        ) : myShop ? (
          <div className={styles.centered}>
            <h2 className={styles.panelTitle}>You already run {myShop.name}</h2>
            <p className={styles.panelText}>Status: {myShop.status}</p>
            <Link href="/seller" className={styles.primaryLink}>
              Open Seller Center
            </Link>
          </div>
        ) : (
          <form className={styles.form} onSubmit={onSubmit}>
            <h2 className={styles.panelTitle}>Open your shop</h2>
            <div>
              <label className={formLabel}>Shop name</label>
              <input
                required
                className={formInput}
                value={form.name}
                placeholder="e.g. Ramallah Crafts"
                onChange={(e) => onNameChange(e.target.value)}
              />
            </div>
            <div>
              <label className={formLabel}>Shop URL</label>
              <div className={styles.slugRow}>
                souqly.app/shop/
                <input
                  required
                  className={formInput}
                  value={form.slug}
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  onChange={(e) => setFormField("slug", e.target.value.toLowerCase())}
                />
              </div>
            </div>
            <div>
              <label className={formLabel}>Tagline</label>
              <input
                className={formInput}
                value={form.tagline}
                maxLength={160}
                placeholder="What makes your shop special?"
                onChange={(e) => setFormField("tagline", e.target.value)}
              />
            </div>
            <div>
              <label className={formLabel}>Brand color</label>
              <input
                type="color"
                className={styles.colorInput}
                value={form.brandColor}
                onChange={(e) => setFormField("brandColor", e.target.value)}
              />
            </div>
            {error && <p className={styles.errorText}>{error}</p>}
            <button disabled={isPending} className={styles.submitButton}>
              {submitLabel}
            </button>
            <p className={styles.formNote}>
              New shops start pending platform approval. Commission is 10% per sale; payouts are manual in
              phase 1.
            </p>
          </form>
        )}
      </section>
    </div>
  );
}
