import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export function useAccountWishlistScreen() {
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const wishlist = useQuery({
    queryKey: queryKeys.wishlist(token),
    queryFn: () => accountAdapter.wishlist(token!),
    enabled: Boolean(token),
  });
  const remove = useMutation({
    mutationFn: (productId: string) => accountAdapter.removeWishlist(token!, productId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.wishlist() }),
  });
  return {
    isLoading: wishlist.isLoading,
    isEmpty: !wishlist.data?.length,
    products: wishlist.data ?? [],
    removeOptions: (wishlist.data ?? []).map((p) => ({ id: p.id, shortTitle: p.title.slice(0, 32) })),
    onRemove: (productId: string) => remove.mutate(productId),
  };
}
