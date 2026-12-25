"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { discountPercent, formatPrice } from "@ai-store/shared";
import { ProductGrid } from "@/components/ProductCard";
import { ProductImage, Stars, inputCls, labelCls } from "@/components/ui";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";
import { useCart } from "@/stores/cart";

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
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
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: "", body: "" });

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

  if (detail.isLoading) {
    return (
      <div className="py-4 sm:py-6" aria-busy="true" aria-label="Loading product">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="skeleton -mx-4 aspect-square sm:mx-0 sm:aspect-[4/3] sm:rounded-3xl" />
          <div className="space-y-3">
            <div className="skeleton h-7 w-4/5 rounded" />
            <div className="skeleton h-4 w-1/2 rounded" />
            <div className="skeleton h-16 rounded-2xl" />
            <div className="skeleton h-12 rounded-xl" />
            <div className="skeleton h-24 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }
  if (detail.isError || !detail.data) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-bold">Product not found</p>
        <p className="mt-1 text-neutral-500">It may have been removed by the seller or platform.</p>
        <Link href="/" className="mt-4 inline-block font-semibold text-brand-700 hover:underline">
          ← Back to marketplace
        </Link>
      </div>
    );
  }
  const { product, shop, reviews, related } = detail.data;
  const discount = discountPercent(product);

  return (
    <div className="pb-36 pt-3 sm:py-6 md:pb-6">
      <nav className="mb-4 hidden text-sm text-neutral-500 sm:block">
        <Link href="/" className="hover:underline">
          Home
        </Link>{" "}
        /{" "}
        <Link href={`/category/${product.categorySlug}`} className="capitalize hover:underline">
          {product.categorySlug.replaceAll("-", " ")}
        </Link>{" "}
        / <span className="text-neutral-800">{product.title}</span>
      </nav>

      <div className="grid gap-5 sm:gap-8 lg:grid-cols-2">
        {/* Gallery: real photos when the listing has them */}
        <div>
          <div className="relative -mx-4 sm:mx-0">
            <ProductImage
              imageUrl={product.images[galleryIndex] ?? product.imageUrl}
              gradient={product.gradient}
              emoji={product.emoji}
              alt={product.title}
              className="aspect-square shadow-sm sm:aspect-[4/3] sm:rounded-3xl"
              emojiClassName="text-[7.5rem] sm:text-[9rem]"
            />
            {discount && (
              <span className="absolute left-4 top-4 rounded-full bg-red-600 px-3 py-1 font-bold text-white">
                -{discount}%
              </span>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="mt-2 grid grid-cols-4 gap-2 sm:mt-3 sm:gap-3">
              {product.images.slice(0, 8).map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setGalleryIndex(i)}
                  aria-label={`View photo ${i + 1}`}
                  className={`overflow-hidden rounded-xl ring-2 sm:rounded-2xl ${
                    i === galleryIndex ? "ring-brand-600" : "ring-transparent opacity-70"
                  }`}
                >
                  <img src={src} alt="" loading="lazy" className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          )}
          {!product.imageUrl && (
            <p className="mt-2 hidden text-xs text-neutral-400 sm:block">
              This listing has no photos yet — showing a placeholder.
            </p>
          )}
        </div>

        {/* Buy box */}
        <div>
          <h1 className="text-xl font-extrabold leading-tight sm:text-3xl">{product.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Stars rating={product.rating} count={product.reviewsCount} />
            <span className="text-sm text-neutral-500">{product.soldCount.toLocaleString()} sold</span>
            <span className="text-sm text-neutral-500">
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-2xl bg-brand-50 px-4 py-3 sm:mt-4">
            <span className="text-[28px] font-extrabold leading-none text-brand-700 sm:text-3xl">
              {formatPrice(product.priceCents)}
            </span>
            {product.compareAtCents && (
              <span className="text-lg text-neutral-400 line-through">
                {formatPrice(product.compareAtCents)}
              </span>
            )}
            {discount && (
              <span className="rounded-full bg-red-600 px-2 py-0.5 text-sm font-bold text-white">
                Save {discount}%
              </span>
            )}
          </div>

          <ul className="mt-4 space-y-1.5 text-sm">
            <li>
              {product.isDigital
                ? "⚡ Instant download after online payment (Paddle/Stripe)"
                : `📦 Delivery in ~${product.deliveryDays} days`}
            </li>
            {!product.isDigital && (
              <li>
                {product.freeShipping
                  ? "🚚 Free shipping"
                  : `🚚 Shipping ${formatPrice(product.shippingCents)}`}{" "}
                · 💵 Cash on Delivery available
              </li>
            )}
            <li>🛡️ Buyer protection: dispute if it arrives damaged or not as described</li>
          </ul>

          {product.personalizationFields.length > 0 && (
            <div className="mt-5 space-y-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
              <p className="font-bold">✏️ Personalize it</p>
              {product.personalizationFields.map((field) => (
                <div key={field.key}>
                  <label className={labelCls}>
                    {field.label}
                    {field.required ? " *" : ""}
                  </label>
                  {field.type === "textarea" ? (
                    <textarea
                      className={inputCls}
                      rows={2}
                      maxLength={field.maxLength}
                      placeholder={field.placeholder}
                      value={personalization[field.key] ?? ""}
                      onChange={(e) =>
                        setPersonalization({ ...personalization, [field.key]: e.target.value })
                      }
                    />
                  ) : field.type === "color" ? (
                    <input
                      type="color"
                      className="h-12 w-24 cursor-pointer rounded-lg border border-neutral-300 sm:h-10 sm:w-20"
                      value={personalization[field.key] ?? "#7c3aed"}
                      onChange={(e) =>
                        setPersonalization({ ...personalization, [field.key]: e.target.value })
                      }
                    />
                  ) : field.type === "select" ? (
                    <select
                      className={inputCls}
                      value={personalization[field.key] ?? ""}
                      onChange={(e) =>
                        setPersonalization({ ...personalization, [field.key]: e.target.value })
                      }
                    >
                      <option value="">Choose…</option>
                      {(field.options ?? []).map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      className={inputCls}
                      maxLength={field.maxLength}
                      placeholder={field.placeholder}
                      value={personalization[field.key] ?? ""}
                      onChange={(e) =>
                        setPersonalization({ ...personalization, [field.key]: e.target.value })
                      }
                    />
                  )}
                </div>
              ))}
              <p className="text-xs text-neutral-500">
                Live preview editor (Konva) lands in the next phase — your text is saved with the order.
              </p>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-2">
              <span className="text-sm font-medium text-neutral-600 md:hidden">Qty</span>
              <button
                aria-label="Decrease quantity"
                className="flex h-11 w-11 items-center justify-center rounded-lg text-lg ring-1 ring-neutral-300 active:scale-95 md:h-auto md:w-auto md:px-3 md:py-2"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                −
              </button>
              <span className="w-8 text-center font-bold">{quantity}</span>
              <button
                aria-label="Increase quantity"
                className="flex h-11 w-11 items-center justify-center rounded-lg text-lg ring-1 ring-neutral-300 active:scale-95 md:h-auto md:w-auto md:px-3 md:py-2"
                onClick={() => setQuantity(quantity + 1)}
              >
                +
              </button>
            </span>
            <button
              onClick={() => add(product, personalization, quantity)}
              className="hidden flex-1 rounded-xl bg-brand-600 py-3 font-semibold text-white hover:bg-brand-700 md:block"
            >
              Add to cart
            </button>
            <button
              onClick={() => {
                add(product, personalization, quantity);
                setDrawerOpen(false);
                router.push("/checkout");
              }}
              className="hidden flex-1 rounded-xl bg-neutral-900 py-3 font-semibold text-white hover:bg-neutral-700 md:block"
            >
              Buy now
            </button>
            <button
              onClick={() => (token ? wishlist.mutate() : router.push("/login"))}
              className="hidden rounded-xl px-4 py-3 ring-1 ring-neutral-300 hover:bg-neutral-50 md:block"
              aria-label="Add to wishlist"
            >
              ❤️
            </button>
          </div>
          {notice && (
            <p className="mt-3 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">{notice}</p>
          )}

          {/* Seller card */}
          <div className="mt-6 flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-2xl text-2xl font-extrabold text-white"
              style={{ backgroundColor: shop.brandColor }}
            >
              {shop.name.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold">{shop.name}</p>
              <Stars rating={shop.rating} count={shop.reviewsCount} />
              <p className="text-xs text-neutral-500">
                {shop.salesCount.toLocaleString()} sales · {shop.tagline}
              </p>
            </div>
            <Link
              href={`/shop/${shop.slug}`}
              className="rounded-xl px-4 py-2 text-sm font-semibold ring-1 ring-neutral-300 hover:bg-neutral-50"
            >
              Visit shop
            </Link>
          </div>
        </div>
      </div>

      {/* Description + attributes */}
      <section className="mt-10 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 lg:col-span-2">
          <h2 className="mb-2 text-lg font-extrabold">Description</h2>
          <p className="leading-relaxed text-neutral-700">{product.description}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {product.tags.map((t) => (
              <Link
                key={t}
                href={`/search?q=${encodeURIComponent(t)}`}
                className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs hover:bg-brand-50"
              >
                #{t}
              </Link>
            ))}
          </div>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
          <h2 className="mb-2 text-lg font-extrabold">Specifications</h2>
          <dl className="space-y-1.5 text-sm">
            {Object.entries(product.attributes).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-neutral-500">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4">
              <dt className="text-neutral-500">Type</dt>
              <dd className="font-medium">{product.isDigital ? "Digital download" : "Physical product"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-neutral-500">Payment</dt>
              <dd className="font-medium">
                {product.isDigital ? "Paddle / Stripe" : "Stripe / Cash on Delivery"}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Reviews + Q&A */}
      <section className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 lg:col-span-2">
          <h2 className="mb-3 text-lg font-extrabold">Buyer reviews</h2>
          {reviews.length === 0 && (
            <p className="text-sm text-neutral-500">No written reviews yet — be the first.</p>
          )}
          <ul className="space-y-4">
            {reviews.map((r) => (
              <li key={r.id} className="border-b border-neutral-100 pb-4 last:border-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold">{r.authorName}</span>
                  <Stars rating={r.rating} />
                  {r.verified && (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                      Verified purchase
                    </span>
                  )}
                </div>
                <p className="mt-1 font-medium">{r.title}</p>
                <p className="text-sm text-neutral-600">{r.body}</p>
              </li>
            ))}
          </ul>
          {user ? (
            <form
              className="mt-5 space-y-3 rounded-2xl bg-neutral-50 p-4"
              onSubmit={(e) => {
                e.preventDefault();
                review.mutate();
              }}
            >
              <p className="font-bold">Write a review</p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setReviewForm({ ...reviewForm, rating: n })}
                    className={`flex h-11 w-11 items-center justify-center text-2xl ${n <= reviewForm.rating ? "text-amber-500" : "text-neutral-300"}`}
                    aria-label={`${n} stars`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <input
                className={inputCls}
                placeholder="Review title"
                required
                value={reviewForm.title}
                onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
              />
              <textarea
                className={inputCls}
                rows={3}
                placeholder="How was it?"
                required
                value={reviewForm.body}
                onChange={(e) => setReviewForm({ ...reviewForm, body: e.target.value })}
              />
              <button
                disabled={review.isPending}
                className="rounded-xl bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
              >
                Post review
              </button>
            </form>
          ) : (
            <p className="mt-4 text-sm text-neutral-500">
              <Link href="/login" className="font-semibold text-brand-700 hover:underline">
                Log in
              </Link>{" "}
              to write a review.
            </p>
          )}
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
          <h2 className="mb-2 text-lg font-extrabold">Questions & answers</h2>
          <p className="text-sm text-neutral-600">
            <span className="font-semibold">Q:</span> Can I pay cash when it arrives?
          </p>
          <p className="mt-1 text-sm text-neutral-600">
            <span className="font-semibold">A:</span>{" "}
            {product.isDigital
              ? "Digital products are paid online (Paddle/Stripe) and delivered instantly."
              : "Yes — choose Cash on Delivery at checkout and pay the courier."}
          </p>
          <p className="mt-3 text-sm text-neutral-500">
            Full Q&A with seller answers lands in the next phase. Meanwhile, ask the AI assistant (✨ button).
          </p>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-8 sm:mt-10">
          <h2 className="mb-3 text-lg font-extrabold sm:text-xl">You may also like</h2>
          <ProductGrid products={related} />
        </section>
      )}

      {/* Sticky buy bar (mobile): sits directly above the bottom tab bar. */}
      <div
        className="fixed inset-x-0 z-40 border-t border-neutral-200 bg-white/95 px-3 py-2 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] backdrop-blur md:hidden"
        style={{ bottom: "calc(var(--bottom-nav-h) + env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto flex max-w-md items-center gap-2">
          <button
            onClick={() => (token ? wishlist.mutate() : router.push("/login"))}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg ring-1 ring-neutral-300 active:scale-95"
            aria-label="Add to wishlist"
          >
            ❤️
          </button>
          <button
            onClick={() => add(product, personalization, quantity)}
            className="min-h-[48px] flex-1 rounded-xl bg-brand-50 font-bold text-brand-700 ring-1 ring-brand-500 transition active:scale-[0.98]"
          >
            Add to cart
          </button>
          <button
            onClick={() => {
              add(product, personalization, quantity);
              setDrawerOpen(false);
              router.push("/checkout");
            }}
            className="min-h-[48px] flex-1 rounded-xl bg-brand-600 font-bold text-white transition active:scale-[0.98]"
          >
            Buy now · {formatPrice(product.priceCents * quantity)}
          </button>
        </div>
      </div>
    </div>
  );
}
