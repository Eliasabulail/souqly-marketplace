import { formatPrice } from "@ai-store/shared";
import { useShallow } from "zustand/react/shallow";
import { useCart } from "@/stores/cart";

export function useCartScreen() {
  const { groups, totalCents, remove, setQuantity, count, hasDigital, hasPhysical } = useCart(
    useShallow((s) => ({
      items: s.items,
      groups: s.groups,
      totalCents: s.totalCents,
      remove: s.remove,
      setQuantity: s.setQuantity,
      count: s.count,
      hasDigital: s.hasDigital,
      hasPhysical: s.hasPhysical,
    })),
  );
  const cartGroups = groups();
  return {
    groups: cartGroups.map((group) => ({
      ...group,
      subtotalLabel: formatPrice(group.subtotalCents),
      items: group.items.map((item) => ({
        ...item,
        lineTotalLabel: formatPrice(item.priceCents * item.quantity),
        personalizationEntries: Object.entries(item.personalization).filter(([, v]) => v),
      })),
    })),
    isEmpty: cartGroups.length === 0,
    count: count(),
    totalLabel: formatPrice(totalCents()),
    mixedCart: hasDigital() && hasPhysical(),
    onRemove: (id: string) => remove(id),
    onDecrease: (item: { id: string; quantity: number }) => setQuantity(item.id, item.quantity - 1),
    onIncrease: (item: { id: string; quantity: number }) => setQuantity(item.id, item.quantity + 1),
  };
}
