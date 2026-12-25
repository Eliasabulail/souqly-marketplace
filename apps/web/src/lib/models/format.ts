import { formatPrice } from "@ai-store/shared";

/** Money label for a cent amount; null/undefined stays null (no price to show). */
export function formatMoneyLabel(cents: number | null | undefined): string | null {
  return cents == null ? null : formatPrice(cents);
}

/** Money label where a value is always expected (0 renders as $0.00). */
export function formatMoney(cents: number): string {
  return formatPrice(cents);
}

/** Locale date label; null/undefined/invalid renders as an empty string. */
export function formatDateLabel(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString();
}

export function formatCountLabel(count: number): string {
  return count.toLocaleString();
}
