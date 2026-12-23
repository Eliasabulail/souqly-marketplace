"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/stores/auth";
import { useCart } from "@/stores/cart";
import { useMounted } from "@/lib/use-mounted";

const CATEGORY_LINKS = [
  { slug: "personalized-gifts", name: "🎁 Personalized Gifts" },
  { slug: "home-living", name: "🏠 Home & Living" },
  { slug: "electronics-accessories", name: "🔌 Electronics" },
  { slug: "fashion-accessories", name: "👜 Fashion" },
  { slug: "kids", name: "🧸 Kids" },
];

export function Header() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const mounted = useMounted();
  const count = useCart((s) => s.count());
  const setDrawerOpen = useCart((s) => s.setDrawerOpen);
  const authUser = useAuth((s) => s.user);
  const user = mounted ? authUser : null;
  const logout = useAuth((s) => s.logout);

  return (
    <header className="sticky top-0 z-40 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-3 sm:h-auto sm:gap-3 sm:px-4 sm:py-3">
        <Link
          href="/"
          className="shrink-0 text-xl font-extrabold tracking-tight sm:text-2xl"
          aria-label="Souqly home"
        >
          Souq<span className="text-brand-600">ly</span>
          <span className="ml-1.5 hidden align-middle text-[10px] font-bold uppercase tracking-wider text-neutral-400 sm:inline">
            AI Marketplace
          </span>
        </Link>
        <form
          className="flex flex-1 items-center"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : "/search");
          }}
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            type="search"
            enterKeyHint="search"
            placeholder="Search products, sellers, gifts…"
            aria-label="Search products"
            className="h-11 w-full min-w-0 rounded-l-full border-2 border-r-0 border-brand-500 px-4 text-base outline-none sm:h-auto sm:py-2 sm:text-sm"
          />
          <button
            className="flex h-11 shrink-0 items-center rounded-r-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700 sm:h-auto sm:py-2.5"
            aria-label="Search"
          >
            🔍
          </button>
        </form>
        <Link
          href="/chat"
          className="hidden shrink-0 rounded-full bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-700 sm:block"
        >
          ✨ Ask AI
        </Link>
        <button
          onClick={() => setDrawerOpen(true)}
          aria-label={`Open cart, ${count} items`}
          className="relative flex h-11 min-w-[44px] shrink-0 items-center justify-center rounded-full px-2 text-lg ring-1 ring-neutral-300 hover:bg-neutral-50 sm:h-auto sm:px-3 sm:py-2 sm:text-sm sm:font-semibold"
        >
          🛒<span className="hidden sm:inline">&nbsp;Cart</span>
          {mounted && count > 0 && (
            <span className="absolute -right-1 -top-1 min-w-[18px] rounded-full bg-brand-600 px-1 text-center text-[11px] font-bold leading-[18px] text-white">
              {count}
            </span>
          )}
        </button>
        {user ? (
          <div className="hidden shrink-0 items-center gap-2 md:flex">
            <Link href="/account/orders" className="text-sm font-semibold hover:underline">
              Orders
            </Link>
            {user.roles.includes("seller") && (
              <Link href="/seller" className="text-sm font-semibold hover:underline">
                Seller Center
              </Link>
            )}
            {user.roles.includes("admin") && (
              <Link href="/platform" className="text-sm font-semibold hover:underline">
                Platform
              </Link>
            )}
            <button onClick={logout} className="text-sm text-neutral-500 hover:underline">
              Log out
            </button>
          </div>
        ) : (
          <div className="hidden shrink-0 items-center gap-2 md:flex">
            <Link href="/sell" className="text-sm font-semibold hover:underline">
              Sell on Souqly
            </Link>
            <Link href="/login" className="text-sm font-semibold hover:underline">
              Log in
            </Link>
            <Link
              href="/signup"
              className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Sign up
            </Link>
          </div>
        )}
      </div>
      <nav className="border-t border-neutral-100" aria-label="Categories">
        <div className="no-scrollbar mx-auto flex max-w-7xl snap-x snap-mandatory gap-1 overflow-x-auto px-3 text-sm sm:px-4 sm:py-1.5">
          {CATEGORY_LINKS.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className="flex min-h-[44px] shrink-0 snap-start items-center whitespace-nowrap rounded-full px-3 hover:bg-brand-50 hover:text-brand-700 sm:min-h-0 sm:py-1"
            >
              {c.name}
            </Link>
          ))}
          <Link
            href="/search?sort=discount"
            className="flex min-h-[44px] shrink-0 snap-start items-center whitespace-nowrap rounded-full px-3 font-semibold text-red-600 hover:bg-red-50 sm:min-h-0 sm:py-1"
          >
            ⚡ Flash Deals
          </Link>
          <Link
            href="/sell"
            className="flex min-h-[44px] shrink-0 snap-start items-center whitespace-nowrap rounded-full px-3 hover:bg-brand-50 sm:min-h-0 sm:py-1 md:hidden"
          >
            🏪 Sell
          </Link>
          {!user && (
            <Link
              href="/login"
              className="flex min-h-[44px] shrink-0 snap-start items-center whitespace-nowrap rounded-full px-3 hover:bg-brand-50 sm:min-h-0 sm:py-1 md:hidden"
            >
              👤 Log in
            </Link>
          )}
          {user && (
            <Link
              href="/account/orders"
              className="flex min-h-[44px] shrink-0 snap-start items-center whitespace-nowrap rounded-full px-3 hover:bg-brand-50 sm:min-h-0 sm:py-1 md:hidden"
            >
              📦 Orders
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}

export function Footer() {
  const pathname = usePathname();
  return (
    <footer
      className={`mt-10 bg-neutral-900 pb-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom))] text-neutral-300 sm:mt-16 md:pb-0 ${
        pathname === "/chat" ? "hidden md:block" : ""
      }`}
    >
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-4">
        <div>
          <p className="text-xl font-extrabold text-white">
            Souq<span className="text-brand-500">ly</span>
          </p>
          <p className="mt-2 text-sm">
            The AI marketplace: many sellers, one smart assistant that knows every stall.
          </p>
        </div>
        <div>
          <p className="font-bold text-white">Shop</p>
          <ul className="mt-2 space-y-1.5 text-sm">
            {CATEGORY_LINKS.map((c) => (
              <li key={c.slug}>
                <Link className="hover:underline" href={`/category/${c.slug}`}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-bold text-white">Sell</p>
          <ul className="mt-2 space-y-1.5 text-sm">
            <li>
              <Link className="hover:underline" href="/sell">
                Open a shop
              </Link>
            </li>
            <li>
              <Link className="hover:underline" href="/seller">
                Seller Center
              </Link>
            </li>
            <li>
              <Link className="hover:underline" href="/signup">
                Create account
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-bold text-white">Payments</p>
          <ul className="mt-2 space-y-1.5 text-sm">
            <li>💳 Paddle — digital products</li>
            <li>💳 Stripe — cards (where available)</li>
            <li>💵 Cash on Delivery — physical products</li>
          </ul>
        </div>
      </div>
      <p className="border-t border-neutral-800 py-4 text-center text-xs text-neutral-500">
        Souqly is a demo marketplace build. Prices in USD. Sellers are responsible for their listings and
        shipping.
      </p>
    </footer>
  );
}
