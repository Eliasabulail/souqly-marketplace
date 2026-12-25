"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { RequireLogin, StatusBadge } from "@/components/ui";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

const TABS = [
  { href: "/seller", label: "📊 Dashboard" },
  { href: "/seller/products", label: "🛍️ Products" },
  { href: "/seller/orders", label: "📦 Orders" },
  { href: "/seller/promotions", label: "🎟️ Promotions" },
  { href: "/seller/earnings", label: "💰 Earnings & Payouts" },
  { href: "/seller/settings", label: "⚙️ Shop Settings" },
];

export default function SellerLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const shop = useQuery({
    queryKey: queryKeys.myShop(token),
    queryFn: () => sellerAdapter.myShop(token!),
    enabled: Boolean(token && user?.roles.includes("seller")),
    retry: false,
  });

  if (!user) {
    return (
      <div className="py-6">
        <RequireLogin what="open the Seller Center" />
      </div>
    );
  }
  if (!user.roles.includes("seller")) {
    return (
      <div className="py-10 text-center">
        <p className="text-lg font-bold">You're not a seller yet</p>
        <p className="mt-1 text-neutral-500">Open a shop to start selling on the marketplace.</p>
        <Link
          href="/sell"
          className="mt-4 inline-block rounded-xl bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700"
        >
          Open a shop
        </Link>
      </div>
    );
  }

  return (
    <div className="py-4 sm:py-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h1 className="text-xl font-extrabold sm:text-3xl">🏪 Seller Center</h1>
        {shop.data && (
          <>
            <span className="font-semibold text-neutral-600">{shop.data.name}</span>
            <StatusBadge status={shop.data.status} />
            <Link
              href={`/shop/${shop.data.slug}`}
              className="text-sm font-semibold text-brand-700 hover:underline"
            >
              View public shop →
            </Link>
          </>
        )}
      </div>
      {shop.data?.status === "pending" && (
        <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          ⏳ Your shop is pending platform approval — products won't appear to buyers until an admin approves
          it (demo: admin@demo.souqly.app → Platform → Shops).
        </p>
      )}
      {shop.data?.status === "suspended" && (
        <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          🚫 Your shop is suspended by the platform. Contact support to appeal.
        </p>
      )}
      <nav
        className="no-scrollbar -mx-4 mt-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        aria-label="Seller Center"
      >
        {TABS.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className={`flex min-h-[44px] shrink-0 snap-start items-center whitespace-nowrap rounded-full px-4 text-sm font-semibold ring-1 sm:min-h-0 sm:py-2 ${
              pathname === t.href
                ? "bg-brand-600 text-white ring-brand-600"
                : "bg-white ring-neutral-300 hover:bg-neutral-50"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <div className="mt-4 sm:mt-6">{children}</div>
    </div>
  );
}
