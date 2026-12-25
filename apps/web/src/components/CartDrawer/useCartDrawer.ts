import { formatPrice } from "@ai-store/shared";
import { useShallow } from "zustand/react/shallow";
import { useCart } from "@/stores/cart";

export function useCartDrawer() {
  const { drawerOpen, setDrawerOpen, groups, totalCents, remove, setQuantity, count } = useCart(
    useShallow((s) => ({
      items: s.items,
      drawerOpen: s.drawerOpen,
      setDrawerOpen: s.setDrawerOpen,
      groups: s.groups,
      totalCents: s.totalCents,
      remove: s.remove,
      setQuantity: s.setQuantity,
      count: s.count,
    })),
  );
  return {
    visible: drawerOpen,
    groups: groups().map((group) => ({
      ...group,
      subtotalLabel: formatPrice(group.subtotalCents),
      items: group.items.map((item) => ({
        ...item,
        lineTotalLabel: formatPrice(item.priceCents * item.quantity),
        personalizationEntries: Object.entries(item.personalization).filter(([, v]) => v),
      })),
    })),
    count: count(),
    totalLabel: formatPrice(totalCents()),
    onClose: () => setDrawerOpen(false),
    onRemove: (id: string) => remove(id),
    onDecrease: (item: { id: string; quantity: number }) => setQuantity(item.id, item.quantity - 1),
    onIncrease: (item: { id: string; quantity: number }) => setQuantity(item.id, item.quantity + 1),
  };
}
