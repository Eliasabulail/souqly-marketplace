import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Product } from "@ai-store/shared";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";
import { GRADIENTS } from "./ProductForm.constants";
import type { ProductFormState } from "./ProductForm.types";

export function useProductForm(existing?: Product) {
  const router = useRouter();
  const token = useAuth((s) => s.token);
  const categories = useQuery({
    queryKey: queryKeys.categories(),
    queryFn: () => catalogAdapter.categories(),
  });
  const [keywords, setKeywords] = useState("");
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>({
    title: existing?.title ?? "",
    description: existing?.description ?? "",
    categorySlug: existing?.categorySlug ?? "fashion-accessories",
    priceUsd: existing ? String(existing.priceCents / 100) : "",
    compareAtUsd: existing?.compareAtCents ? String(existing.compareAtCents / 100) : "",
    stock: existing?.stock ?? 100,
    emoji: existing?.emoji ?? "🛍️",
    gradient: existing?.gradient ?? GRADIENTS[0]!,
    isDigital: existing?.isDigital ?? false,
    deliveryDays: existing?.deliveryDays ?? 9,
    freeShipping: existing?.freeShipping ?? false,
    shippingUsd: existing ? String(existing.shippingCents / 100) : "2.99",
    tags: existing?.tags.join(", ") ?? "",
    personalize: (existing?.personalizationFields.length ?? 0) > 0,
  });

  const assist = useMutation({
    mutationFn: () =>
      sellerAdapter.listingAssist(token!, {
        keywords,
        categorySlug: form.categorySlug,
        priceUsd: form.priceUsd ? parseFloat(form.priceUsd) : undefined,
      }),
    onSuccess: (result) => {
      setForm((f) => ({
        ...f,
        title: result.title,
        description: result.description,
        tags: result.tags.join(", "),
      }));
      setAiNote(
        result.mode === "openrouter"
          ? "🤖 AI listing generated with OpenRouter — review and edit before saving."
          : "🤖 Demo listing generated from your keywords (set OPENROUTER_API_KEY for real AI copy) — review and edit before saving.",
      );
    },
    onError: (e) => setError(e instanceof Error ? e.message : "AI assist failed."),
  });

  const save = useMutation({
    mutationFn: () => {
      const body = {
        title: form.title,
        description: form.description,
        categorySlug: form.categorySlug,
        priceCents: Math.round(parseFloat(form.priceUsd) * 100),
        compareAtCents: form.compareAtUsd ? Math.round(parseFloat(form.compareAtUsd) * 100) : null,
        stock: Number(form.stock),
        emoji: form.emoji,
        gradient: form.gradient,
        isDigital: form.isDigital,
        deliveryDays: form.isDigital ? 0 : Number(form.deliveryDays),
        freeShipping: form.freeShipping,
        shippingCents:
          form.isDigital || form.freeShipping ? 0 : Math.round(parseFloat(form.shippingUsd || "0") * 100),
        attributes: existing?.attributes ?? {},
        personalizationFields: form.personalize
          ? [
              {
                key: "name",
                label: "Name to print",
                type: "text",
                required: true,
                placeholder: "e.g. Sofia",
                maxLength: 30,
              },
              {
                key: "message",
                label: "Your message",
                type: "textarea",
                required: false,
                placeholder: "Write something from the heart…",
                maxLength: 200,
              },
            ]
          : [],
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };
      return existing
        ? sellerAdapter.updateProduct(token!, existing.id, body)
        : sellerAdapter.createProduct(token!, body);
    },
    onSuccess: () => router.push("/seller/products"),
    onError: (e) => setError(e instanceof Error ? e.message : "Could not save product."),
  });

  return {
    form,
    setFormField: <K extends keyof ProductFormState>(key: K, value: ProductFormState[K]) =>
      setForm((f) => ({ ...f, [key]: value })),
    categories: categories.data ?? [],
    keywords,
    setKeywords,
    aiNote,
    error,
    gradients: GRADIENTS,
    assistPending: assist.isPending,
    assistDisabled: assist.isPending || keywords.trim().length < 3,
    onAssist: () => assist.mutate(),
    savePending: save.isPending,
    onSubmit: (e: FormEvent) => {
      e.preventDefault();
      setError(null);
      save.mutate();
    },
    submitLabel: save.isPending ? "Saving…" : existing ? "Save changes" : "Publish product",
    assistLabel: assist.isPending ? "Writing…" : "✨ Generate listing",
  };
}
