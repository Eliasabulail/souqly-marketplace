import { SKELETON_CARD_COUNT } from "./LoadingScreen.constants";

/** Pure function (no React hooks), so LoadingScreen stays a Server Component. */
export function useLoadingScreen() {
  return { keys: Array.from({ length: SKELETON_CARD_COUNT }, (_, i) => i) };
}
