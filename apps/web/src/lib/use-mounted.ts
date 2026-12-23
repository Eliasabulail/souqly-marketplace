"use client";

import { useEffect, useState } from "react";

/** True after first client render — gate persisted-store UI (cart badge,
 *  auth) behind it to avoid SSR hydration mismatches. */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
