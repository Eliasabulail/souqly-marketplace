import { useQuery } from "@tanstack/react-query";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export function useAccountReviewsScreen() {
  const token = useAuth((s) => s.token);
  const reviews = useQuery({
    queryKey: queryKeys.myReviews(token),
    queryFn: () => accountAdapter.myReviews(token!),
    enabled: Boolean(token),
  });
  return {
    isLoading: reviews.isLoading,
    isEmpty: !reviews.data?.length,
    reviews: reviews.data ?? [],
  };
}
