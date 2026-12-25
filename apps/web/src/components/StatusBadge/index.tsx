import { styles } from "./StatusBadge.styles";
import { useStatusBadge } from "./useStatusBadge";

export function StatusBadge({ status }: { status: string }) {
  const { label, statusClass } = useStatusBadge(status);
  return <span className={`${styles.badge} ${statusClass}`}>{label}</span>;
}
