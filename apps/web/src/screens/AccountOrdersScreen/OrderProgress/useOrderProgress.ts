import type { SubOrder } from "@ai-store/shared";
import { FLOW, FLOW_DIGITAL, FLOW_PREPAID } from "./OrderProgress.constants";

/** Pure function (no React hooks). */
export function useOrderProgress(sub: SubOrder) {
  const steps = sub.paymentMethod === "cod" ? FLOW : sub.isDigital ? FLOW_DIGITAL : FLOW_PREPAID;
  const idx = steps.indexOf(sub.status);
  return {
    visible: idx !== -1,
    steps: steps.map((step, i) => ({ key: step, done: i <= idx })),
    statusLabel: sub.status.replaceAll("_", " "),
  };
}
