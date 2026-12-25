"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useProviders } from "./useProviders";

export function Providers({ children }: { children: ReactNode }) {
  const { client } = useProviders();
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
