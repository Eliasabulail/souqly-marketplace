import { usePathname } from "next/navigation";
import { useAuth } from "@/stores/auth";
import { TABS } from "./AccountLayout.constants";

export function useAccountLayout() {
  const pathname = usePathname();
  const user = useAuth((s) => s.user);
  return {
    user,
    userLine: user ? `${user.displayName} · ${user.email} · ${user.roles.join(", ")}` : "",
    isSeller: Boolean(user?.roles.includes("seller")),
    tabs: TABS.map((t) => ({ ...t, active: pathname === t.href })),
  };
}
