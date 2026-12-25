"use client";

import { EmptyState } from "@/components/EmptyState";
import { formInput, formLabel } from "@/components/shared/form.styles";
import { styles } from "./SellerPromotionsScreen.styles";
import { useSellerPromotionsScreen } from "./useSellerPromotionsScreen";

export function SellerPromotionsScreen() {
  const { form, setFormField, notice, coupons, isEmpty, createPending, onSubmit, onDelete } =
    useSellerPromotionsScreen();

  return (
    <div className={styles.root}>
      <section className={styles.createCard}>
        <h2 className={styles.cardTitle}>🎟️ Create a coupon for your shop</h2>
        <p className={styles.cardText}>
          Discount comes out of your subtotal before commission. Share the code anywhere.
        </p>
        <form className={styles.form} onSubmit={onSubmit}>
          <div>
            <label className={formLabel}>Code</label>
            <input
              required
              className={formInput}
              value={form.code}
              placeholder="e.g. SUMMER20"
              onChange={(e) => setFormField("code", e.target.value.toUpperCase())}
            />
          </div>
          <div>
            <label className={formLabel}>Percent off</label>
            <input
              required
              type="number"
              min={1}
              max={90}
              className={formInput}
              value={form.percentOff}
              onChange={(e) => setFormField("percentOff", Number(e.target.value))}
            />
          </div>
          <div>
            <label className={formLabel}>Description</label>
            <input
              className={formInput}
              value={form.description}
              placeholder="20% off everything in my shop"
              onChange={(e) => setFormField("description", e.target.value)}
            />
          </div>
          {notice && <p className={styles.noticeText}>{notice}</p>}
          <button disabled={createPending} className={styles.submitButton}>
            Create coupon
          </button>
        </form>
        <div className={styles.tipNote}>
          ⚡ Flash deals: set a compare-at price on a product and it appears in Flash Deals automatically,
          sorted by discount.
        </div>
      </section>

      <section>
        <h2 className={styles.listTitle}>Your coupons</h2>
        {isEmpty && (
          <EmptyState emoji="🎟️" title="No coupons yet">
            <p>Create one to boost sales — buyers love a code.</p>
          </EmptyState>
        )}
        <div className={styles.list}>
          {coupons.map((c) => (
            <article key={c.id} className={styles.couponCard}>
              <div className={styles.couponIcon}>🎟️</div>
              <div className={styles.couponBody}>
                <p className={styles.couponCode}>
                  {c.code} <span className={styles.couponPercent}>−{c.percentOff}%</span>
                </p>
                <p className={styles.couponDescription}>{c.description || "Shop coupon"}</p>
              </div>
              <button onClick={() => onDelete(c.id)} className={styles.deleteButton}>
                Delete
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
