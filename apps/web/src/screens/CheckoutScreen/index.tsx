"use client";

import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { formInput, formLabel } from "@/components/shared/form.styles";
import { styles } from "./CheckoutScreen.styles";
import { useCheckoutScreen } from "./useCheckoutScreen";

export function CheckoutScreen() {
  const {
    order,
    isEmpty,
    user,
    email,
    setEmail,
    couponCode,
    setCouponCode,
    cod,
    setCodField,
    message,
    paymentBlurb,
    methodOptions,
    onSelectMethod,
    showCodForm,
    groups,
    totalLabel,
    codFeeLabel,
    shippingLabel,
    showCodFee,
    grandTotalLabel,
    placeOrderPending,
    submitLabel,
    mobileTotalCaption,
    mobileSubmitLabel,
    onSubmit,
    showDemoPay,
    demoPayPending,
    onDemoPay,
  } = useCheckoutScreen();

  if (order) {
    return (
      <div className={styles.orderWrap}>
        <div className={styles.orderCard}>
          <h1 className={styles.orderTitle}>✅ Order {order.id}</h1>
          <p className={styles.orderMeta}>
            {order.methodIcon} {order.methodTitle} · Total {order.totalLabel}
            {order.codFeeNote}
          </p>
          {message && <p className={styles.orderMessage}>{message}</p>}
          <div className={styles.subOrderList}>
            {order.subOrders.map((sub) => (
              <section key={sub.id} className={styles.subOrderCard}>
                <div className={styles.subOrderHeader}>
                  <p className={styles.subOrderShop}>🏪 {sub.shopName}</p>
                  <StatusBadge status={sub.status} />
                </div>
                <ul className={styles.subOrderItems}>
                  {sub.items.map((i, idx) => (
                    <li key={idx} className={styles.subOrderItemRow}>
                      <span>
                        {i.emoji} {i.title} × {i.quantity}
                      </span>
                      <span className={styles.subOrderItemPrice}>{i.lineTotalLabel}</span>
                    </li>
                  ))}
                </ul>
                <p className={styles.subOrderShipping}>
                  {sub.shippingLine}
                  {sub.discountNote}
                </p>
              </section>
            ))}
          </div>
          {showDemoPay && (
            <button onClick={onDemoPay} disabled={demoPayPending} className={styles.demoPayButton}>
              🧪 Demo: simulate payment (provider not configured, no real charge)
            </button>
          )}
          <div className={styles.orderActions}>
            <Link href="/account/orders" className={styles.trackLink}>
              Track my orders
            </Link>
            <Link href="/" className={styles.continueLink}>
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className={styles.emptyWrap}>
        <EmptyState emoji="🧺" title="Nothing to check out">
          <p>Your cart is empty.</p>
          <Link href="/" className={styles.browseLink}>
            Browse the marketplace
          </Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <h1 className={styles.title}>Checkout</h1>
      <div className={styles.layout}>
        <form id="checkout-form" className={styles.form} onSubmit={onSubmit}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Contact</h2>
            <label className={formLabel}>Email for order updates & digital delivery</label>
            <input
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              enterKeyHint="next"
              className={formInput}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            {!user && (
              <p className={styles.guestNote}>
                Guest checkout works.{" "}
                <Link href="/login" className={styles.loginLink}>
                  Log in
                </Link>{" "}
                to track orders in your account.
              </p>
            )}
          </section>

          <section className={styles.section}>
            <h2 className={styles.paymentTitle}>Payment method</h2>
            <p className={styles.paymentBlurb}>{paymentBlurb}</p>
            <div className={styles.methodList}>
              {methodOptions.map((m) => {
                return (
                  <label
                    key={m.value}
                    className={`${styles.methodOption} ${
                      !m.valid
                        ? styles.methodInvalid
                        : m.selected
                          ? styles.methodSelected
                          : styles.methodUnselected
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      className={styles.methodRadio}
                      disabled={!m.valid}
                      checked={m.selected}
                      onChange={() => onSelectMethod(m.value)}
                    />
                    <span className={styles.methodBody}>
                      <span className={styles.methodTitleRow}>
                        <span className={styles.methodIcon} aria-hidden>
                          {m.icon}
                        </span>{" "}
                        {m.title}
                        {m.feeLabel && <span className={styles.feeBadge}>+{m.feeLabel} fee</span>}
                        {m.valid && !m.configured && (
                          <span className={styles.notConfiguredBadge}>Not configured (demo)</span>
                        )}
                        {!m.valid && <span className={styles.invalidBadge}>Not valid for this cart</span>}
                      </span>
                      <span className={styles.methodNote}>{m.note}</span>
                    </span>
                  </label>
                );
              })}
            </div>

            {showCodForm && (
              <div className={styles.codForm}>
                <p className={styles.codTitle}>💵 Delivery details — pay cash to the courier</p>
                <div>
                  <label className={formLabel}>Full name *</label>
                  <input
                    required
                    autoComplete="name"
                    enterKeyHint="next"
                    className={formInput}
                    value={cod.name}
                    onChange={(e) => setCodField("name", e.target.value)}
                    placeholder="Your full name"
                  />
                </div>
                <div>
                  <label className={formLabel}>Phone *</label>
                  <input
                    required
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    enterKeyHint="next"
                    className={formInput}
                    value={cod.phone}
                    onChange={(e) => setCodField("phone", e.target.value)}
                    placeholder="+970 59…"
                  />
                </div>
                <div className={styles.codAddressField}>
                  <label className={formLabel}>Address *</label>
                  <input
                    required
                    autoComplete="street-address"
                    enterKeyHint="next"
                    className={formInput}
                    value={cod.address}
                    onChange={(e) => setCodField("address", e.target.value)}
                    placeholder="Street, building, landmark"
                  />
                </div>
                <div>
                  <label className={formLabel}>City *</label>
                  <input
                    required
                    autoComplete="address-level2"
                    enterKeyHint="done"
                    className={formInput}
                    value={cod.city}
                    onChange={(e) => setCodField("city", e.target.value)}
                    placeholder="City"
                  />
                </div>
                <p className={styles.codHint}>
                  The seller confirms your order first, then ships. Refusing the parcel may limit future COD
                  orders.
                </p>
              </div>
            )}
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Coupon</h2>
            <input
              className={formInput}
              autoCapitalize="characters"
              autoCorrect="off"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Try WELCOME10"
            />
          </section>

          {message && <p className={styles.errorText}>{message}</p>}
          <button disabled={placeOrderPending} className={styles.submitButton}>
            {submitLabel}
          </button>
        </form>

        <aside className={styles.summary}>
          <h2 className={styles.summaryTitle}>Summary by seller</h2>
          <div className={styles.summaryGroups}>
            {groups.map((g) => (
              <div key={g.shopId}>
                <p className={styles.summaryShop}>🏪 {g.shopName}</p>
                <ul className={styles.summaryItems}>
                  {g.items.map((i) => (
                    <li key={i.id} className={styles.summaryItemRow}>
                      <span className={styles.summaryItemTitle}>
                        {i.emoji} {i.title} × {i.quantity}
                      </span>
                      <span>{i.lineTotalLabel}</span>
                    </li>
                  ))}
                </ul>
                <p className={styles.summarySubtotalRow}>
                  <span>Subtotal</span>
                  <span>{g.subtotalLabel}</span>
                </p>
              </div>
            ))}
          </div>
          <dl className={styles.summaryTotals}>
            <div className={styles.subOrderItemRow}>
              <dt className={styles.summaryLabel}>Items subtotal</dt>
              <dd>{totalLabel}</dd>
            </div>
            <div className={styles.subOrderItemRow}>
              <dt className={styles.summaryLabel}>Shipping</dt>
              <dd>{shippingLabel}</dd>
            </div>
            {showCodFee && (
              <div className={styles.subOrderItemRow}>
                <dt className={styles.summaryLabel}>COD fee</dt>
                <dd>{codFeeLabel}</dd>
              </div>
            )}
            <div className={styles.summaryTotalRow}>
              <dt>Total</dt>
              <dd>{grandTotalLabel}</dd>
            </div>
          </dl>
          <p className={styles.subOrderShipping}>
            Coupon discounts are applied on the order. Each seller fulfills their part separately.
          </p>
        </aside>
      </div>

      {/* Sticky pay bar (mobile). Bottom tab bar is hidden on /checkout,
          so this sits at the very bottom with safe-area padding. */}
      <div
        className={styles.stickyBar}
        style={{ paddingBottom: "calc(0.625rem + env(safe-area-inset-bottom))" }}
      >
        <div className={styles.stickyRow}>
          <div className={styles.stickyTotalWrap}>
            <p className={styles.stickyCaption}>{mobileTotalCaption}</p>
            <p className={styles.stickyTotal}>{grandTotalLabel}</p>
          </div>
          <button
            type="submit"
            form="checkout-form"
            disabled={placeOrderPending}
            className={styles.stickySubmitButton}
          >
            {mobileSubmitLabel}
          </button>
        </div>
        {message && <p className={styles.stickyMessage}>{message}</p>}
      </div>
    </div>
  );
}
