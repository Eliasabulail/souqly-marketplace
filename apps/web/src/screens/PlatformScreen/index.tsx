"use client";

import Link from "next/link";
import { ProductImage } from "@/components/ProductImage";
import { RequireLogin } from "@/components/RequireLogin";
import { StatusBadge } from "@/components/StatusBadge";
import { formInput, formLabel } from "@/components/shared/form.styles";
import { styles } from "./PlatformScreen.styles";
import { usePlatformScreen } from "./usePlatformScreen";

export function PlatformScreen() {
  const {
    user,
    isAdmin,
    tab,
    setTab,
    tabs,
    notice,
    statsCards,
    shops,
    products,
    orders,
    disputes,
    payouts,
    settings,
    setSettingsField,
    settingsMeta,
    onShopStatus,
    onProductStatus,
    onResolveDispute,
    onPayoutPaid,
    saveSettingsPending,
    onSaveSettings,
  } = usePlatformScreen();
  if (!user)
    return (
      <div className={styles.loginWrap}>
        <RequireLogin what="open platform admin" />
      </div>
    );
  if (!isAdmin) {
    return (
      <div className={styles.forbidden}>
        <p className={styles.forbiddenTitle}>Platform admin only</p>
        <p className={styles.mutedText}>
          Log in as admin@demo.souqly.app (password demo1234) to manage the marketplace.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <h1 className={styles.title}>👑 Platform Admin</h1>
      <p className={styles.mutedText}>
        Marketplace owner controls: sellers, moderation, disputes, payouts, commission & COD fee.
      </p>
      <nav className={styles.tabs} aria-label="Platform admin">
        {tabs.map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`${styles.tabButton} ${tab === t.value ? styles.tabActive : styles.tabInactive}`}
          >
            {t.label}
          </button>
        ))}
      </nav>
      {notice && <p className={styles.noticeText}>{notice}</p>}

      <div className={styles.tabPanel}>
        {tab === "Overview" &&
          (statsCards ? (
            <div className={styles.statsGrid}>
              {statsCards.map((c) => (
                <div key={c.label} className={styles.statCard}>
                  <p className={styles.statIcon}>{c.icon}</p>
                  <p className={styles.statValue}>{c.value}</p>
                  <p className={styles.statLabel}>{c.label}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className={styles.emptyText}>Loading stats…</p>
          ))}

        {tab === "Shops" && (
          <div className={styles.cardList}>
            {shops.map((shop) => (
              <article key={shop.id} className={styles.shopCard}>
                <div className={styles.shopAvatar} style={{ backgroundColor: shop.brandColor }}>
                  {shop.initial}
                </div>
                <div className={styles.cardBody}>
                  <p className={styles.cardTitle}>
                    <Link href={`/shop/${shop.slug}`} className={styles.shopLink}>
                      {shop.name}
                    </Link>{" "}
                    <StatusBadge status={shop.status} />
                  </p>
                  <p className={styles.cardMeta}>
                    {shop.ownerEmail} · {shop.productsCount} products · {shop.ordersCount} orders · Revenue{" "}
                    {shop.revenueLabel} · Commission {shop.commissionLabel}
                  </p>
                </div>
                <div className={styles.cardActions}>
                  {shop.status !== "active" && (
                    <button onClick={() => onShopStatus(shop.id, "active")} className={styles.approveButton}>
                      {shop.status === "pending" ? "✅ Approve" : "Reactivate"}
                    </button>
                  )}
                  {shop.status === "active" && (
                    <button
                      onClick={() => onShopStatus(shop.id, "suspended")}
                      className={styles.dangerButton}
                    >
                      Suspend
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === "Products" && (
          <div className={styles.cardList}>
            {products.map((p) => (
              <article key={p.id} className={styles.productCard}>
                <ProductImage
                  imageUrl={p.imageUrl}
                  gradient={p.gradient}
                  emoji={p.emoji}
                  alt={p.title}
                  className={styles.productImage}
                  emojiClassName={styles.productEmoji}
                />
                <div className={styles.cardBody}>
                  <p className={styles.productTitle}>{p.title}</p>
                  <p className={styles.cardMeta}>
                    {p.shopName} · {p.priceLabel} · {p.soldCountLabel} sold
                  </p>
                </div>
                <StatusBadge status={p.status} />
                {p.status === "active" ? (
                  <button onClick={() => onProductStatus(p.id, "hidden")} className={styles.dangerButton}>
                    Hide listing
                  </button>
                ) : (
                  <button onClick={() => onProductStatus(p.id, "active")} className={styles.approveButton}>
                    Reactivate
                  </button>
                )}
              </article>
            ))}
          </div>
        )}

        {tab === "Orders" && (
          <div className={styles.cardList}>
            {orders.map((o) => (
              <article key={o.id} className={styles.orderCard}>
                <div className={styles.cardHeader}>
                  <p className={styles.cardTitle}>
                    {o.id} · {o.email} · {o.paymentLabel}
                  </p>
                  <div className={styles.orderTotalWrap}>
                    <span className={styles.orderTotal}>{o.totalLabel}</span>
                    <StatusBadge status={o.status} />
                  </div>
                </div>
                <ul className={styles.subOrderList}>
                  {o.subOrders.map((sub) => (
                    <li key={sub.id} className={styles.subOrderRow}>
                      <span>
                        🏪 {sub.shopName}: {sub.itemsSummary}
                      </span>
                      <span>
                        Commission {sub.commissionLabel} · <StatusBadge status={sub.status} />
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}

        {tab === "Disputes" && (
          <div className={styles.cardList}>
            {disputes.length === 0 && <p className={styles.emptyText}>No disputes. 🎉</p>}
            {disputes.map((d) => (
              <article key={d.id} className={styles.orderCard}>
                <div className={styles.cardHeader}>
                  <p className={styles.cardTitle}>{d.reason}</p>
                  <StatusBadge status={d.status} />
                </div>
                <p className={styles.disputeMeta}>
                  {d.shopName} · Order {d.orderId} · {d.createdAtLabel}
                </p>
                <p className={styles.disputeBody}>{d.description}</p>
                {d.aiSummary && <p className={styles.aiSummary}>🤖 {d.aiSummary}</p>}
                {d.resolutionNote && (
                  <p className={styles.disputeBody}>
                    <span className={styles.decisionLabel}>Decision:</span> {d.resolutionNote}
                  </p>
                )}
                {d.status === "open" && (
                  <div className={styles.disputeActions}>
                    <button
                      onClick={() => onResolveDispute(d.id, "resolved")}
                      className={styles.resolveButton}
                    >
                      Resolve for buyer
                    </button>
                    <button
                      onClick={() => onResolveDispute(d.id, "rejected")}
                      className={styles.rejectButton}
                    >
                      Reject dispute
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        {tab === "Payouts" && (
          <div className={styles.cardList}>
            <p className={styles.payoutNote}>
              Phase 1 payouts are manual: pay the seller by bank transfer outside the app, then mark it paid
              here. Automatic split payouts need Stripe Connect/PayPal, which do not serve Palestine.
            </p>
            {payouts.length === 0 && <p className={styles.payoutEmptyText}>No payout requests yet.</p>}
            {payouts.map((p) => (
              <article key={p.id} className={styles.payoutCard}>
                <div>
                  <p className={styles.orderTotal}>
                    {p.amountLabel} → {p.shopName}
                  </p>
                  <p className={styles.cardMeta}>
                    {p.note} · {p.createdAtLabel}
                  </p>
                </div>
                <div className={styles.payoutActions}>
                  <StatusBadge status={p.status} />
                  {p.status === "pending" && (
                    <button onClick={() => onPayoutPaid(p.id)} className={styles.approveButton}>
                      Mark manually paid
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === "Settings" && settingsMeta && (
          <form className={styles.settingsForm} onSubmit={onSaveSettings}>
            <h2 className={styles.settingsTitle}>Marketplace settings</h2>
            <div>
              <label className={formLabel}>
                Commission rate % (currently {settingsMeta.commissionPercentLabel})
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                max={50}
                className={formInput}
                placeholder={settingsMeta.commissionPercentPlaceholder}
                value={settings.commissionPercent}
                onChange={(e) => setSettingsField("commissionPercent", e.target.value)}
              />
              <p className={styles.settingsHint}>
                Applies to new orders. Existing sub-orders keep their rate.
              </p>
            </div>
            <div>
              <label className={formLabel}>
                Cash on Delivery fee, USD (currently {settingsMeta.codFeeLabel})
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                max={100}
                className={formInput}
                placeholder={settingsMeta.codFeePlaceholder}
                value={settings.codFeeUsd}
                onChange={(e) => setSettingsField("codFeeUsd", e.target.value)}
              />
              <p className={styles.settingsHint}>
                Flat fee charged to the buyer on COD orders, kept by the platform.
              </p>
            </div>
            <button disabled={saveSettingsPending} className={styles.saveButton}>
              Save settings
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
