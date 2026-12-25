import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";
import type { CouponFormState } from "./SellerPromotionsScreen.types";

export function useSellerPromotionsScreen() {
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const [form, setForm] = useState<CouponFormState>({ code: "", percentOff: 10, description: "" });
  const [notice, setNotice] = useState<string | null>(null);

  const coupons = useQuery({
    queryKey: queryKeys.sellerCoupons(token),
    queryFn: () => sellerAdapter.coupons(token!),
    enabled: Boolean(token),
  });
  const create = useMutation({
    mutationFn: () => sellerAdapter.createCoupon(token!, form),
    onSuccess: (c) => {
      setNotice(`Coupon ${c.code} created — buyers get ${c.percentOff}% off your products.`);
      setForm({ code: "", percentOff: 10, description: "" });
      queryClient.invalidateQueries({ queryKey: queryKeys.sellerCoupons() });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : "Could not create coupon."),
  });
  const remove = useMutation({
    mutationFn: (id: string) => sellerAdapter.deleteCoupon(token!, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.sellerCoupons() }),
  });

  return {
    form,
    setFormField: <K extends keyof CouponFormState>(key: K, value: CouponFormState[K]) =>
      setForm((f) => ({ ...f, [key]: value })),
    notice,
    coupons: coupons.data ?? [],
    isEmpty: coupons.data?.length === 0,
    createPending: create.isPending,
    onSubmit: (e: FormEvent) => {
      e.preventDefault();
      setNotice(null);
      create.mutate();
    },
    onDelete: (id: string) => remove.mutate(id),
  };
}
