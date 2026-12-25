import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CATEGORY_LINKS } from "@/components/shared/category-links.constants";
import { useMounted } from "@/lib/use-mounted";
import { useAuth } from "@/stores/auth";
import { useCart } from "@/stores/cart";

export function useHeader() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const mounted = useMounted();
  const count = useCart((s) => s.count());
  const setDrawerOpen = useCart((s) => s.setDrawerOpen);
  const authUser = useAuth((s) => s.user);
  const user = mounted ? authUser : null;
  const logout = useAuth((s) => s.logout);
  return {
    q,
    setQ,
    onSearchSubmit: (e: FormEvent) => {
      e.preventDefault();
      router.push(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : "/search");
    },
    user,
    isSeller: Boolean(user?.roles.includes("seller")),
    isAdmin: Boolean(user?.roles.includes("admin")),
    count,
    showBadge: mounted && count > 0,
    categoryLinks: CATEGORY_LINKS.map((c) => ({ ...c, href: `/category/${c.slug}` })),
    onOpenCart: () => setDrawerOpen(true),
    logout,
  };
}
