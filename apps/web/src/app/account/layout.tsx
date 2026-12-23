"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { RequireLogin } from "@/components/ui";
import { useAuth } from "@/stores/auth";

const TABS = [
  { href: "/account/orders", label: "📦 Orders" },
  { href: "/account/wishlist", label: "❤️ Wishlist" },
  { href: "/account/reviews", label: "⭐ My reviews" },
  { href: "/account/disputes", label: "⚖️ Disputes" },
];

export default function AccountLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const user = useAuth((s) => s.user);
  return (
    <div className="py-4 sm:py-6">
      <h1 className="text-xl font-extrabold sm:text-3xl">My account</h1>
      {user && (
        <p className="mt-1 text-neutral-500">
          {user.displayName} · {user.email} · {user.roles.join(", ")}
        </p>
      )}
      <nav
        className="no-scrollbar -mx-4 mt-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        aria-label="Account"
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
        {user?.roles.includes("seller") && (
          <Link
            href="/seller"
            className="flex min-h-[44px] shrink-0 snap-start items-center whitespace-nowrap rounded-full bg-neutral-900 px-4 text-sm font-semibold text-white hover:bg-neutral-700 sm:min-h-0 sm:py-2"
          >
            🏪 Seller Center
          </Link>
        )}
      </nav>
      <div className="mt-4 sm:mt-6">{user ? children : <RequireLogin what="see your account" />}</div>
    </div>
  );
}
