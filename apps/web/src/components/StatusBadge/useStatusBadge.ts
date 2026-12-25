import { statusFallback, statusStyles } from "./StatusBadge.styles";

/** Derived label + color class for StatusBadge. Pure function (no React
 *  hooks), so StatusBadge stays a Server Component. */
export function useStatusBadge(status: string) {
  return {
    label: status.replaceAll("_", " "),
    statusClass: statusStyles[status] ?? statusFallback,
  };
}
