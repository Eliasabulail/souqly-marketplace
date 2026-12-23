"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/stores/auth";
import { useCart } from "@/stores/cart";

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Catalog data changes slowly; orders/chat pass their own
            // freshness needs. Avoid refetch storms on focus/remount.
            staleTime: 60_000,
            gcTime: 5 * 60_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  // Persisted stores use skipHydration so first client render matches SSR;
  // rehydrate from localStorage right after mount.
  useEffect(() => {
    void useAuth.persist.rehydrate();
    void useCart.persist.rehydrate();
  }, []);

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
