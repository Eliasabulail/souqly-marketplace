import { useQuery } from "@tanstack/react-query";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export function useAccountDisputesScreen() {
  const token = useAuth((s) => s.token);
  const disputes = useQuery({
    queryKey: queryKeys.myDisputes(token),
    queryFn: () => accountAdapter.myDisputes(token!),
    enabled: Boolean(token),
  });
  return {
    isLoading: disputes.isLoading,
    isEmpty: !disputes.data?.length,
    disputes: disputes.data ?? [],
  };
}
