import { usePathname } from "next/navigation";
import { useMounted } from "@/lib/use-mounted";
import { useAuth } from "@/stores/auth";
import { useCart } from "@/stores/cart";
import { NAV_HIDDEN_ROUTES } from "./BottomNav.constants";
import type { BottomNavItem } from "./BottomNav.types";

function navHidden(pathname: string | null) {
  return pathname != null && NAV_HIDDEN_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}

/**
 * Mobile tab bar: Home, Categories, raised AI Chat in the
 * center, Cart with live badge, Account. Mobile only (<768px).
 */
export function useBottomNav() {
  const pathname = usePathname();
  const mounted = useMounted();
  const count = useCart((s) => s.count());
  const user = useAuth((s) => s.user);

  const badge = mounted ? count : 0;
  const items: BottomNavItem[] = [
    { href: "/", label: "Home", icon: "🏠", active: pathname === "/" },
    {
      href: "/categories",
      label: "Categories",
      icon: "🗂️",
      active: pathname === "/categories" || (pathname?.startsWith("/category/") ?? false),
    },
    { href: "/chat", label: "AI Chat", icon: "✨", active: false, center: true },
    {
      href: "/cart",
      label: "Cart",
      icon: "🛒",
      active: pathname === "/cart",
      badge,
      badgeLabel: badge > 99 ? "99+" : String(badge),
    },
    {
      href: mounted && user ? "/account/orders" : "/login",
      label: "Account",
      icon: "👤",
      active: (pathname?.startsWith("/account") ?? false) || pathname === "/login",
    },
  ];
  return { hidden: navHidden(pathname), items };
}
