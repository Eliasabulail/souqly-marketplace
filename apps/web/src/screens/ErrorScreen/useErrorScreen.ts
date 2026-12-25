import { useEffect } from "react";
import type { ErrorScreenProps } from "./ErrorScreen.types";

export function useErrorScreen(error: ErrorScreenProps["error"]) {
  useEffect(() => {
    console.error(error);
  }, [error]);
}
