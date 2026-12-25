import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";
import { TABS } from "./SellerLayout.constants";

export function useSellerLayout() {
  const pathname = usePathname();
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const shop = useQuery({
    queryKey: queryKeys.myShop(token),
    queryFn: () => sellerAdapter.myShop(token!),
    enabled: Boolean(token && user?.roles.includes("seller")),
    retry: false,
  });
  return {
    user,
    isSeller: Boolean(user?.roles.includes("seller")),
    shop: shop.data ? { ...shop.data, href: `/shop/${shop.data.slug}` } : undefined,
    tabs: TABS.map((t) => ({ ...t, active: pathname === t.href })),
  };
}
