import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";
import { SELL_FEATURES } from "./SellScreen.constants";
import type { SellFormState } from "./SellScreen.types";

export function useSellScreen() {
  const router = useRouter();
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const [form, setForm] = useState<SellFormState>({ name: "", slug: "", tagline: "", brandColor: "#ea580c" });
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState(false);

  const myShop = useQuery({
    queryKey: queryKeys.myShop(token),
    queryFn: () => sellerAdapter.myShop(token!),
    enabled: Boolean(token && user?.roles.includes("seller")),
    retry: false,
  });

  const create = useMutation({
    mutationFn: () => sellerAdapter.createShop(token!, form),
    onSuccess: () => setCreated(true),
    onError: (e) => setError(e instanceof Error ? e.message : "Could not create shop."),
  });

  return {
    user,
    form,
    setFormField: <K extends keyof SellFormState>(key: K, value: SellFormState[K]) =>
      setForm((f) => ({ ...f, [key]: value })),
    onNameChange: (name: string) =>
      setForm((f) => ({
        ...f,
        name,
        slug:
          f.slug ||
          name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
      })),
    features: SELL_FEATURES,
    created,
    myShop: myShop.data,
    error,
    isPending: create.isPending,
    submitLabel: create.isPending ? "Creating shop…" : "Create shop",
    onSubmit: (e: FormEvent) => {
      e.preventDefault();
      setError(null);
      create.mutate();
    },
    onGoSellerCenter: () => router.push("/seller"),
  };
}
