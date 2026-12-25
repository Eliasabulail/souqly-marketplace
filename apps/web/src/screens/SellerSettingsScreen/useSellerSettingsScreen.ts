import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";
import type { ShopSettingsFormState } from "./SellerSettingsScreen.types";

export function useSellerSettingsScreen() {
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const shop = useQuery({
    queryKey: queryKeys.myShop(token),
    queryFn: () => sellerAdapter.myShop(token!),
    enabled: Boolean(token),
    retry: false,
  });
  const [form, setForm] = useState<ShopSettingsFormState>({
    name: "",
    slug: "",
    tagline: "",
    brandColor: "#ea580c",
  });
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (shop.data) {
      setForm({
        name: shop.data.name,
        slug: shop.data.slug,
        tagline: shop.data.tagline,
        brandColor: shop.data.brandColor,
      });
    }
  }, [shop.data]);

  const save = useMutation({
    mutationFn: () => sellerAdapter.updateShop(token!, form),
    onSuccess: () => {
      setNotice("Shop settings saved.");
      queryClient.invalidateQueries({ queryKey: queryKeys.myShop() });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : "Save failed."),
  });

  return {
    isLoading: shop.isLoading,
    hasShop: Boolean(shop.data),
    form,
    setFormField: <K extends keyof ShopSettingsFormState>(key: K, value: ShopSettingsFormState[K]) =>
      setForm((f) => ({ ...f, [key]: value })),
    notice,
    savePending: save.isPending,
    onSubmit: (e: FormEvent) => {
      e.preventDefault();
      setNotice(null);
      save.mutate();
    },
  };
}
