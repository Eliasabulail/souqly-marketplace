import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export function useSellerProductsScreen() {
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const products = useQuery({
    queryKey: queryKeys.sellerProducts(token),
    queryFn: () => sellerAdapter.products(token!),
    enabled: Boolean(token),
  });
  const remove = useMutation({
    mutationFn: (id: string) => sellerAdapter.deleteProduct(token!, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.sellerProducts() }),
  });
  return {
    isLoading: products.isLoading,
    isEmpty: products.data?.length === 0,
    products: (products.data ?? []).map((p) => ({
      ...p,
      categoryLabel: p.categorySlug.replaceAll("-", " "),
      typeLabel: p.isDigital ? "⚡ Digital" : "📦 Physical",
      ratingLabel: p.rating || "—",
    })),
    onDelete: (p: { id: string; title: string }) => {
      if (confirm(`Delete "${p.title}"?`)) remove.mutate(p.id);
    },
  };
}
