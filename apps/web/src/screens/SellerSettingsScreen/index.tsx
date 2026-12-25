"use client";

import { formInput, formLabel } from "@/components/shared/form.styles";
import { styles } from "./SellerSettingsScreen.styles";
import { useSellerSettingsScreen } from "./useSellerSettingsScreen";

export function SellerSettingsScreen() {
  const { isLoading, hasShop, form, setFormField, notice, savePending, onSubmit } = useSellerSettingsScreen();

  if (isLoading) return <p className={styles.loadingText}>Loading shop…</p>;
  if (!hasShop) return <p className={styles.loadingText}>No shop found.</p>;

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <h2 className={styles.title}>Shop settings</h2>
      <div>
        <label className={formLabel}>Shop name</label>
        <input
          required
          className={formInput}
          value={form.name}
          onChange={(e) => setFormField("name", e.target.value)}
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
          maxLength={160}
          value={form.tagline}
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
      {notice && <p className={styles.noticeText}>{notice}</p>}
      <button disabled={savePending} className={styles.submitButton}>
        Save settings
      </button>
    </form>
  );
}
