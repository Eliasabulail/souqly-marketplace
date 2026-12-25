"use client";

import Link from "next/link";
import { ProductGrid } from "@/components/ProductGrid";
import { ProductImage } from "@/components/ProductImage";
import { Stars } from "@/components/Stars";
import { formInput, formLabel } from "@/components/shared/form.styles";
import { styles } from "./ProductScreen.styles";
import type { ProductScreenProps } from "./ProductScreen.types";
import { useProductScreen } from "./useProductScreen";

export function ProductScreen({ params }: ProductScreenProps) {
  const {
    isLoading,
    isError,
    product,
    shop,
    reviews,
    related,
    discount,
    mainImage,
    galleryThumbs,
    galleryIndex,
    setGalleryIndex,
    quantity,
    onDecreaseQuantity,
    onIncreaseQuantity,
    personalization,
    setPersonalizationField,
    notice,
    user,
    onAddToCart,
    onBuyNow,
    onWishlist,
    buyNowLabel,
    reviewForm,
    setReviewField,
    ratingOptions,
    reviewPending,
    onSubmitReview,
  } = useProductScreen(params);
  if (isLoading) {
    return (
      <div className={styles.loadingWrap} aria-busy="true" aria-label="Loading product">
        <div className={styles.loadingGrid}>
          <div className={styles.loadingImage} />
          <div className={styles.loadingBody}>
            <div className={styles.loadingTitle} />
            <div className={styles.loadingSubtitle} />
            <div className={styles.loadingPrice} />
            <div className={styles.loadingButton} />
            <div className={styles.loadingCard} />
          </div>
        </div>
      </div>
    );
  }
  if (isError || !product || !shop) {
    return (
      <div className={styles.notFound}>
        <p className={styles.notFoundTitle}>Product not found</p>
        <p className={styles.mutedText}>It may have been removed by the seller or platform.</p>
        <Link href="/" className={styles.backLink}>
          ← Back to marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <nav className={styles.breadcrumb}>
        <Link href="/" className={styles.breadcrumbLink}>
          Home
        </Link>{" "}
        /{" "}
        <Link href={`/category/${product.categorySlug}`} className={styles.breadcrumbCategoryLink}>
          {product.categoryLabel}
        </Link>{" "}
        / <span className={styles.breadcrumbCurrent}>{product.title}</span>
      </nav>

      <div className={styles.mainGrid}>
        {/* Gallery: real photos when the listing has them */}
        <div>
          <div className={styles.galleryWrap}>
            <ProductImage
              imageUrl={mainImage}
              gradient={product.gradient}
              emoji={product.emoji}
              alt={product.title}
              className={styles.mainImage}
              emojiClassName={styles.mainImageEmoji}
            />
            {discount && <span className={styles.discountBadge}>-{discount}%</span>}
          </div>
          {galleryThumbs.length > 1 && (
            <div className={styles.thumbGrid}>
              {galleryThumbs.map((thumb, i) => (
                <button
                  key={thumb.src}
                  type="button"
                  onClick={() => setGalleryIndex(i)}
                  aria-label={thumb.label}
                  className={`${styles.thumbButton} ${
                    i === galleryIndex ? styles.thumbSelected : styles.thumbUnselected
                  }`}
                >
                  <img src={thumb.src} alt="" loading="lazy" className={styles.thumbImage} />
                </button>
              ))}
            </div>
          )}
          {!product.imageUrl && (
            <p className={styles.noPhotoNote}>This listing has no photos yet — showing a placeholder.</p>
          )}
        </div>

        {/* Buy box */}
        <div>
          <h1 className={styles.title}>{product.title}</h1>
          <div className={styles.metaRow}>
            <Stars rating={product.rating} count={product.reviewsCount} />
            <span className={styles.metaText}>{product.soldCountLabel} sold</span>
            <span className={styles.metaText}>{product.stockLabel}</span>
          </div>

          <div className={styles.priceBox}>
            <span className={styles.price}>{product.priceLabel}</span>
            {product.compareAtCents && (
              <span className={styles.compareAtPrice}>{product.compareAtLabel}</span>
            )}
            {discount && <span className={styles.saveBadge}>Save {discount}%</span>}
          </div>

          <ul className={styles.deliveryList}>
            <li>{product.deliveryLine}</li>
            {!product.isDigital && <li>{product.shippingLine} · 💵 Cash on Delivery available</li>}
            <li>🛡️ Buyer protection: dispute if it arrives damaged or not as described</li>
          </ul>

          {product.personalizationFields.length > 0 && (
            <div className={styles.personalizeCard}>
              <p className={styles.personalizeTitle}>✏️ Personalize it</p>
              {product.personalizationFields.map((field) => (
                <div key={field.key}>
                  <label className={formLabel}>
                    {field.label}
                    {field.required ? " *" : ""}
                  </label>
                  {field.type === "textarea" ? (
                    <textarea
                      className={formInput}
                      rows={2}
                      maxLength={field.maxLength}
                      placeholder={field.placeholder}
                      value={personalization[field.key] ?? ""}
                      onChange={(e) => setPersonalizationField(field.key, e.target.value)}
                    />
                  ) : field.type === "color" ? (
                    <input
                      type="color"
                      className={styles.colorInput}
                      value={personalization[field.key] ?? "#7c3aed"}
                      onChange={(e) => setPersonalizationField(field.key, e.target.value)}
                    />
                  ) : field.type === "select" ? (
                    <select
                      className={formInput}
                      value={personalization[field.key] ?? ""}
                      onChange={(e) => setPersonalizationField(field.key, e.target.value)}
                    >
                      <option value="">Choose…</option>
                      {(field.options ?? []).map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      className={formInput}
                      maxLength={field.maxLength}
                      placeholder={field.placeholder}
                      value={personalization[field.key] ?? ""}
                      onChange={(e) => setPersonalizationField(field.key, e.target.value)}
                    />
                  )}
                </div>
              ))}
              <p className={styles.personalizeNote}>
                Live preview editor (Konva) lands in the next phase — your text is saved with the order.
              </p>
            </div>
          )}

          <div className={styles.buyRow}>
            <span className={styles.quantityControls}>
              <span className={styles.quantityLabel}>Qty</span>
              <button
                aria-label="Decrease quantity"
                className={styles.quantityButton}
                onClick={onDecreaseQuantity}
              >
                −
              </button>
              <span className={styles.quantityValue}>{quantity}</span>
              <button
                aria-label="Increase quantity"
                className={styles.quantityButton}
                onClick={onIncreaseQuantity}
              >
                +
              </button>
            </span>
            <button onClick={onAddToCart} className={styles.addToCartButton}>
              Add to cart
            </button>
            <button onClick={onBuyNow} className={styles.buyNowButton}>
              Buy now
            </button>
            <button onClick={onWishlist} className={styles.wishlistButton} aria-label="Add to wishlist">
              ❤️
            </button>
          </div>
          {notice && <p className={styles.noticeText}>{notice}</p>}

          {/* Seller card */}
          <div className={styles.sellerCard}>
            <div className={styles.sellerAvatar} style={{ backgroundColor: shop.brandColor }}>
              {shop.initial}
            </div>
            <div className={styles.sellerBody}>
              <p className={styles.personalizeTitle}>{shop.name}</p>
              <Stars rating={shop.rating} count={shop.reviewsCount} />
              <p className={styles.personalizeNote}>
                {shop.salesCountLabel} sales · {shop.tagline}
              </p>
            </div>
            <Link href={`/shop/${shop.slug}`} className={styles.visitShopLink}>
              Visit shop
            </Link>
          </div>
        </div>
      </div>

      {/* Description + attributes */}
      <section className={styles.detailsGrid}>
        <div className={styles.descriptionCard}>
          <h2 className={styles.cardTitle}>Description</h2>
          <p className={styles.descriptionText}>{product.description}</p>
          <div className={styles.tagList}>
            {product.tagLinks.map((t) => (
              <Link key={t.label} href={t.href} className={styles.tagLink}>
                #{t.label}
              </Link>
            ))}
          </div>
        </div>
        <div className={styles.specCard}>
          <h2 className={styles.cardTitle}>Specifications</h2>
          <dl className={styles.specList}>
            {product.attributeEntries.map(([k, v]) => (
              <div key={k} className={styles.specRow}>
                <dt className={styles.specLabel}>{k}</dt>
                <dd className={styles.specValue}>{v}</dd>
              </div>
            ))}
            <div className={styles.specRow}>
              <dt className={styles.specLabel}>Type</dt>
              <dd className={styles.specValue}>{product.typeLabel}</dd>
            </div>
            <div className={styles.specRow}>
              <dt className={styles.specLabel}>Payment</dt>
              <dd className={styles.specValue}>{product.paymentLabel}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Reviews + Q&A */}
      <section className={styles.reviewsGrid}>
        <div className={styles.descriptionCard}>
          <h2 className={styles.reviewsTitle}>Buyer reviews</h2>
          {reviews.length === 0 && <p className={styles.metaText}>No written reviews yet — be the first.</p>}
          <ul className={styles.reviewList}>
            {reviews.map((r) => (
              <li key={r.id} className={styles.reviewItem}>
                <div className={styles.quantityControls}>
                  <span className={styles.personalizeTitle}>{r.authorName}</span>
                  <Stars rating={r.rating} />
                  {r.verified && <span className={styles.verifiedBadge}>Verified purchase</span>}
                </div>
                <p className={styles.reviewTitle}>{r.title}</p>
                <p className={styles.reviewBody}>{r.body}</p>
              </li>
            ))}
          </ul>
          {user ? (
            <form className={styles.reviewForm} onSubmit={onSubmitReview}>
              <p className={styles.personalizeTitle}>Write a review</p>
              <div className={styles.ratingStars}>
                {ratingOptions.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setReviewField("rating", n)}
                    className={`${styles.ratingStar} ${n <= reviewForm.rating ? styles.ratingStarActive : styles.ratingStarInactive}`}
                    aria-label={`${n} stars`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <input
                className={formInput}
                placeholder="Review title"
                required
                value={reviewForm.title}
                onChange={(e) => setReviewField("title", e.target.value)}
              />
              <textarea
                className={formInput}
                rows={3}
                placeholder="How was it?"
                required
                value={reviewForm.body}
                onChange={(e) => setReviewField("body", e.target.value)}
              />
              <button disabled={reviewPending} className={styles.postReviewButton}>
                Post review
              </button>
            </form>
          ) : (
            <p className={styles.loginPrompt}>
              <Link href="/login" className={styles.loginLink}>
                Log in
              </Link>{" "}
              to write a review.
            </p>
          )}
        </div>
        <div className={styles.specCard}>
          <h2 className={styles.cardTitle}>Questions & answers</h2>
          <p className={styles.reviewBody}>
            <span className={styles.qaLabel}>Q:</span> Can I pay cash when it arrives?
          </p>
          <p className={styles.qaText}>
            <span className={styles.qaLabel}>A:</span> {product.qaAnswer}
          </p>
          <p className={styles.qaNote}>
            Full Q&A with seller answers lands in the next phase. Meanwhile, ask the AI assistant (✨ button).
          </p>
        </div>
      </section>

      {related.length > 0 && (
        <section className={styles.relatedSection}>
          <h2 className={styles.relatedTitle}>You may also like</h2>
          <ProductGrid products={related} />
        </section>
      )}

      {/* Sticky buy bar (mobile): sits directly above the bottom tab bar. */}
      <div
        className={styles.stickyBar}
        style={{ bottom: "calc(var(--bottom-nav-h) + env(safe-area-inset-bottom))" }}
      >
        <div className={styles.stickyRow}>
          <button onClick={onWishlist} className={styles.stickyWishlistButton} aria-label="Add to wishlist">
            ❤️
          </button>
          <button onClick={onAddToCart} className={styles.stickyAddButton}>
            Add to cart
          </button>
          <button onClick={onBuyNow} className={styles.stickyBuyButton}>
            {buyNowLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
