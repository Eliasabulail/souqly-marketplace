import { useQuery } from "@tanstack/react-query";
import { use } from "react";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export function useSellerProductEditScreen(params: Promise<{ id: string }>) {
  const { id } = use(params);
  const token = useAuth((s) => s.token);
  const products = useQuery({
    queryKey: queryKeys.sellerProducts(token),
    queryFn: () => sellerAdapter.products(token!),
    enabled: Boolean(token),
  });
  return {
    isLoading: products.isLoading,
    existing: products.data?.find((p) => p.id === id),
  };
}
