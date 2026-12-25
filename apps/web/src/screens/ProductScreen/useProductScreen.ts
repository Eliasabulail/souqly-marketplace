import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { use, useState, type FormEvent } from "react";
import { formatPrice } from "@ai-store/shared";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";
import { useCart } from "@/stores/cart";
import { REVIEW_RATING_OPTIONS } from "./ProductScreen.constants";
import type { ReviewFormState } from "./ProductScreen.types";

export function useProductScreen(params: Promise<{ slug: string }>) {
  const { slug } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const add = useCart((s) => s.add);
  const setDrawerOpen = useCart((s) => s.setDrawerOpen);
  const [quantity, setQuantity] = useState(1);
  const [personalization, setPersonalization] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [reviewForm, setReviewForm] = useState<ReviewFormState>({ rating: 5, title: "", body: "" });

  const detail = useQuery({
    queryKey: queryKeys.product(slug),
    queryFn: () => catalogAdapter.product(slug),
  });

  const wishlist = useMutation({
    mutationFn: () => accountAdapter.addWishlist(token!, detail.data!.product.id),
    onSuccess: () => setNotice("Saved to your wishlist ❤️"),
    onError: (e) => setNotice(e instanceof Error ? e.message : "Could not save."),
  });
  const review = useMutation({
    mutationFn: () =>
      accountAdapter.createReview(token!, { productId: detail.data!.product.id, ...reviewForm }),
    onSuccess: () => {
      setNotice("Thanks! Your review is live.");
      setReviewForm({ rating: 5, title: "", body: "" });
      queryClient.invalidateQueries({ queryKey: queryKeys.product(slug) });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : "Could not post review."),
  });

  const data = detail.data;
  const product = data
    ? {
        ...data.product,
        categoryLabel: data.product.categorySlug.replaceAll("-", " "),
        stockLabel: data.product.stock > 0 ? `${data.product.stock} in stock` : "Out of stock",
        deliveryLine: data.product.isDigital
          ? "⚡ Instant download after online payment (Paddle/Stripe)"
          : `📦 Delivery in ~${data.product.deliveryDays} days`,
        shippingLine: data.product.freeShipping
          ? "🚚 Free shipping"
          : `🚚 Shipping ${formatPrice(data.product.shippingCents)}`,
        tagLinks: data.product.tags.map((t) => ({
          label: t,
          href: `/search?q=${encodeURIComponent(t)}`,
        })),
        attributeEntries: Object.entries(data.product.attributes),
        typeLabel: data.product.isDigital ? "Digital download" : "Physical product",
        paymentLabel: data.product.isDigital ? "Paddle / Stripe" : "Stripe / Cash on Delivery",
        qaAnswer: data.product.isDigital
          ? "Digital products are paid online (Paddle/Stripe) and delivered instantly."
          : "Yes — choose Cash on Delivery at checkout and pay the courier.",
      }
    : null;

  return {
    isLoading: detail.isLoading,
    isError: detail.isError,
    product,
    shop: data ? { ...data.shop, initial: data.shop.name.charAt(0) } : null,
    reviews: data?.reviews ?? [],
    related: data?.related ?? [],
    discount: data?.product.discountPercent ?? null,
    mainImage: data ? (data.product.images[galleryIndex] ?? data.product.imageUrl) : null,
    galleryThumbs: (data?.product.images ?? [])
      .slice(0, 8)
      .map((src, i) => ({ src, label: `View photo ${i + 1}` })),
    galleryIndex,
    setGalleryIndex,
    quantity,
    onDecreaseQuantity: () => setQuantity(Math.max(1, quantity - 1)),
    onIncreaseQuantity: () => setQuantity(quantity + 1),
    personalization,
    setPersonalizationField: (key: string, value: string) =>
      setPersonalization((p) => ({ ...p, [key]: value })),
    notice,
    user,
    onAddToCart: () => {
      if (data) add(data.product, personalization, quantity);
    },
    onBuyNow: () => {
      if (!data) return;
      add(data.product, personalization, quantity);
      setDrawerOpen(false);
      router.push("/checkout");
    },
    onWishlist: () => (token ? wishlist.mutate() : router.push("/login")),
    buyNowLabel: data ? `Buy now · ${formatPrice(data.product.priceCents * quantity)}` : "Buy now",
    reviewForm,
    setReviewField: <K extends keyof ReviewFormState>(key: K, value: ReviewFormState[K]) =>
      setReviewForm((f) => ({ ...f, [key]: value })),
    ratingOptions: REVIEW_RATING_OPTIONS,
    reviewPending: review.isPending,
    onSubmitReview: (e: FormEvent) => {
      e.preventDefault();
      review.mutate();
    },
  };
}
