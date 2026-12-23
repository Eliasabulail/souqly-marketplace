"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useAuth } from "@/stores/auth";
import { useCart } from "@/stores/cart";
import { useMounted } from "@/lib/use-mounted";

/**
 * Routes where the bottom tab bar is hidden on mobile because the page has
 * its own focused bottom UI: chat (input bar) and checkout (pay bar).
 */
const NAV_HIDDEN_ROUTES = ["/chat", "/checkout"];

function navHidden(pathname: string | null) {
  return pathname != null && NAV_HIDDEN_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}

/** Main content wrapper. Bottom-nav clearance lives on the footer (always
 *  rendered below content) plus per-page padding where sticky bars sit. */
export function PageMain({ children }: { children: ReactNode }) {
  return <main className="mx-auto w-full max-w-7xl px-4">{children}</main>;
}

/**
 * AliExpress-style mobile tab bar: Home, Categories, raised AI Chat in the
 * center, Cart with live badge, Account. Mobile only (<768px).
 */
export function BottomNav() {
  const pathname = usePathname();
  const mounted = useMounted();
  const count = useCart((s) => s.count());
  const user = useAuth((s) => s.user);

  if (navHidden(pathname)) return null;

  const items = [
    { href: "/", label: "Home", icon: "🏠", active: pathname === "/" },
    {
      href: "/categories",
      label: "Categories",
      icon: "🗂️",
      active: pathname === "/categories" || (pathname?.startsWith("/category/") ?? false),
    },
    { href: "/chat", label: "AI Chat", icon: "✨", active: false, center: true },
    { href: "/cart", label: "Cart", icon: "🛒", active: pathname === "/cart", badge: mounted ? count : 0 },
    {
      href: mounted && user ? "/account/orders" : "/login",
      label: "Account",
      icon: "👤",
      active: (pathname?.startsWith("/account") ?? false) || pathname === "/login",
    },
  ];

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white/95 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] backdrop-blur md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto grid h-16 max-w-md grid-cols-5">
        {items.map((item) =>
          item.center ? (
            <Link
              key={item.label}
              href={item.href}
              aria-label="AI shopping assistant"
              className="relative flex flex-col items-center justify-end pb-1.5"
            >
              <span className="absolute -top-3 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-rose-500 text-2xl text-white shadow-lg ring-4 ring-white transition active:scale-95">
                {item.icon}
              </span>
              <span className="text-[11px] font-bold text-brand-700">{item.label}</span>
            </Link>
          ) : (
            <Link
              key={item.label}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition active:scale-95 ${
                item.active ? "text-brand-700" : "text-neutral-500"
              }`}
            >
              <span className="relative text-[22px] leading-none">
                {item.icon}
                {item.badge != null && item.badge > 0 && (
                  <span className="absolute -right-3 -top-1.5 min-w-[18px] rounded-full bg-brand-600 px-1 text-center text-[11px] font-bold leading-[18px] text-white">
                    {item.badge > 99 ? "99+" : item.badge}
                  </span>
                )}
              </span>
              <span className={`text-[11px] leading-none ${item.active ? "font-bold" : "font-medium"}`}>
                {item.label}
              </span>
              {item.active && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-brand-600" />}
            </Link>
          ),
        )}
      </div>
    </nav>
  );
}
