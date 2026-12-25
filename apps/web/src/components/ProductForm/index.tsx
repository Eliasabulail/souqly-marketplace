"use client";

import type { Product } from "@ai-store/shared";
import { formInput, formLabel } from "@/components/shared/form.styles";
import { styles } from "./ProductForm.styles";
import { useProductForm } from "./useProductForm";

export function ProductForm({ existing }: { existing?: Product }) {
  const {
    form,
    setFormField,
    categories,
    keywords,
    setKeywords,
    aiNote,
    error,
    gradients,
    assistDisabled,
    onAssist,
    savePending,
    onSubmit,
    submitLabel,
    assistLabel,
  } = useProductForm(existing);
  return (
    <form className={styles.root} onSubmit={onSubmit}>
      {/* AI listing assistant */}
      <section className={styles.aiSection}>
        <h2 className={styles.sectionTitle}>🤖 AI listing assistant</h2>
        <p className={styles.aiText}>
          Type keywords, get a title, description and tags. Edit anything before saving.
        </p>
        <div className={styles.aiRow}>
          <input
            className={styles.aiInput}
            placeholder="e.g. handmade olive wood serving board palestine gift"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
          />
          <button type="button" disabled={assistDisabled} onClick={onAssist} className={styles.aiButton}>
            {assistLabel}
          </button>
        </div>
        {aiNote && <p className={styles.aiNote}>{aiNote}</p>}
      </section>

      <section className={styles.section}>
        <div>
          <label className={formLabel}>Title *</label>
          <input
            required
            className={formInput}
            value={form.title}
            onChange={(e) => setFormField("title", e.target.value)}
          />
        </div>
        <div>
          <label className={formLabel}>Description *</label>
          <textarea
            required
            rows={4}
            className={formInput}
            value={form.description}
            onChange={(e) => setFormField("description", e.target.value)}
          />
        </div>
        <div className={styles.fieldGrid}>
          <div>
            <label className={formLabel}>Category</label>
            <select
              className={formInput}
              value={form.categorySlug}
              onChange={(e) => setFormField("categorySlug", e.target.value)}
            >
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.emoji} {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={formLabel}>Price (USD) *</label>
            <input
              required
              type="number"
              step="0.01"
              min="0.01"
              className={formInput}
              value={form.priceUsd}
              onChange={(e) => setFormField("priceUsd", e.target.value)}
            />
          </div>
          <div>
            <label className={formLabel}>Compare-at price (USD)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              className={formInput}
              value={form.compareAtUsd}
              onChange={(e) => setFormField("compareAtUsd", e.target.value)}
              placeholder="Optional"
            />
          </div>
          <div>
            <label className={formLabel}>Stock</label>
            <input
              type="number"
              min="0"
              className={formInput}
              value={form.stock}
              onChange={(e) => setFormField("stock", Number(e.target.value))}
            />
          </div>
          <div>
            <label className={formLabel}>Emoji (image placeholder)</label>
            <input
              className={formInput}
              maxLength={8}
              value={form.emoji}
              onChange={(e) => setFormField("emoji", e.target.value)}
            />
          </div>
          <div>
            <label className={formLabel}>Card color</label>
            <div className={styles.gradientOptions}>
              {gradients.map((g) => (
                <button
                  key={g}
                  type="button"
                  aria-label={g}
                  onClick={() => setFormField("gradient", g)}
                  className={`${styles.gradientSwatch} ${g} ${form.gradient === g ? styles.gradientSwatchSelected : ""}`}
                />
              ))}
            </div>
          </div>
        </div>
        <div>
          <label className={formLabel}>Tags (comma separated — helps AI search)</label>
          <input
            className={formInput}
            value={form.tags}
            onChange={(e) => setFormField("tags", e.target.value)}
            placeholder="gift, handmade, wedding"
          />
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Delivery & payment type</h2>
        <div className={styles.typeGrid}>
          <button
            type="button"
            onClick={() => setFormField("isDigital", false)}
            className={`${styles.typeOption} ${!form.isDigital ? styles.typeOptionSelected : styles.typeOptionUnselected}`}
          >
            <p className={styles.typeTitle}>📦 Physical product</p>
            <p className={styles.typeText}>Ships to the buyer. Paid by Stripe or Cash on Delivery.</p>
          </button>
          <button
            type="button"
            onClick={() => setFormField("isDigital", true)}
            className={`${styles.typeOption} ${form.isDigital ? styles.typeOptionSelected : styles.typeOptionUnselected}`}
          >
            <p className={styles.typeTitle}>⚡ Digital product</p>
            <p className={styles.typeText}>Instant download. Paid by Paddle or Stripe (no COD).</p>
          </button>
        </div>
        {!form.isDigital && (
          <div className={styles.fieldGrid}>
            <div>
              <label className={formLabel}>Delivery days</label>
              <input
                type="number"
                min="1"
                max="90"
                className={formInput}
                value={form.deliveryDays}
                onChange={(e) => setFormField("deliveryDays", Number(e.target.value))}
              />
            </div>
            <div>
              <label className={formLabel}>Shipping (USD)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className={formInput}
                value={form.shippingUsd}
                disabled={form.freeShipping}
                onChange={(e) => setFormField("shippingUsd", e.target.value)}
              />
            </div>
            <label className={styles.freeShippingOption}>
              <input
                type="checkbox"
                checked={form.freeShipping}
                onChange={(e) => setFormField("freeShipping", e.target.checked)}
              />
              Free shipping
            </label>
          </div>
        )}
        <label className={styles.personalizeOption}>
          <input
            type="checkbox"
            checked={form.personalize}
            onChange={(e) => setFormField("personalize", e.target.checked)}
          />
          Personalizable (buyer adds name + message)
        </label>
      </section>

      {error && <p className={styles.errorText}>{error}</p>}
      <button disabled={savePending} className={styles.submitButton}>
        {submitLabel}
      </button>
    </form>
  );
}
