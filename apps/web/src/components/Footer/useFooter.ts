import { usePathname } from "next/navigation";
import { CATEGORY_LINKS } from "@/components/shared/category-links.constants";

export function useFooter() {
  const pathname = usePathname();
  return {
    isChatPage: pathname === "/chat",
    categoryLinks: CATEGORY_LINKS.map((c) => ({ ...c, href: `/category/${c.slug}` })),
  };
}
