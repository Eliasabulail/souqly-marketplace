import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Presentational primitives — Server Components by default.
 * Interactive hooks live in @/lib/use-mounted and leaf client components.
 */

export function Stars({ rating, count }: { rating: number; count?: number }) {
  if (!rating) return <span className="text-xs text-neutral-400 sm:text-sm">No ratings yet</span>;
  return (
    <span className="whitespace-nowrap text-xs text-amber-500 sm:text-sm">
      {"★".repeat(Math.max(1, Math.round(rating)))}
      <span className="ml-1 text-neutral-500">
        {rating.toFixed(1)}
        {count != null ? ` (${count.toLocaleString()})` : ""}
      </span>
    </span>
  );
}

const STATUS_STYLES: Record<string, string> = {
  pending_payment: "bg-amber-100 text-amber-800",
  pending_confirmation: "bg-amber-100 text-amber-800",
  confirmed: "bg-sky-100 text-sky-800",
  paid: "bg-sky-100 text-sky-800",
  shipped: "bg-violet-100 text-violet-800",
  delivered: "bg-emerald-100 text-emerald-800",
  delivered_paid: "bg-emerald-100 text-emerald-800",
  completed: "bg-emerald-600 text-white",
  cancelled: "bg-neutral-200 text-neutral-600",
  refused: "bg-red-100 text-red-700",
  refunded: "bg-red-100 text-red-700",
  active: "bg-emerald-100 text-emerald-800",
  pending: "bg-amber-100 text-amber-800",
  suspended: "bg-red-100 text-red-700",
  hidden: "bg-neutral-200 text-neutral-600",
  open: "bg-amber-100 text-amber-800",
  resolved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-700",
  manual: "bg-sky-100 text-sky-800",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLES[status] ?? "bg-neutral-100 text-neutral-700"}`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

export function EmptyState({
  emoji,
  title,
  children,
}: {
  emoji: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-3xl bg-white px-6 py-14 text-center shadow-sm ring-1 ring-black/5">
      <div className="text-5xl">{emoji}</div>
      <h2 className="mt-4 text-xl font-bold">{title}</h2>
      {children && <div className="mx-auto mt-2 max-w-md text-sm text-neutral-500">{children}</div>}
    </div>
  );
}

export function RequireLogin({ what }: { what: string }) {
  return (
    <EmptyState emoji="🔐" title={`Log in to ${what}`}>
      <p>Use a demo account from the README (password demo1234) or create your own.</p>
      <div className="mt-5 flex justify-center gap-3">
        <Link
          href="/login"
          className="rounded-xl bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700"
        >
          Log in
        </Link>
        <Link
          href="/signup"
          className="rounded-xl bg-white px-5 py-2.5 font-semibold ring-1 ring-neutral-300 hover:bg-neutral-50"
        >
          Sign up
        </Link>
      </div>
    </EmptyState>
  );
}

/* 16px text + 48px height on phones (no iOS focus zoom, thumb-friendly);
   compact designed sizes from sm up. */
export const inputCls =
  "min-h-[48px] w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-3 text-base outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 sm:min-h-0 sm:py-2.5 sm:text-sm";
export const labelCls = "mb-1 block text-sm font-medium text-neutral-700";

/**
 * Product imagery: real photo when the listing has one, otherwise the
 * gradient + emoji placeholder. Plain img keeps remote demo CDNs simple.
 */
export function ProductImage({
  imageUrl,
  gradient,
  emoji,
  alt,
  className = "",
  emojiClassName = "text-5xl",
}: {
  imageUrl?: string | null;
  gradient: string;
  emoji: string;
  alt: string;
  className?: string;
  emojiClassName?: string;
}) {
  if (imageUrl) {
    return (
      <div className={`relative overflow-hidden bg-neutral-100 ${className}`}>
        <img
          src={imageUrl}
          alt={alt}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
    );
  }
  return (
    <div
      className={`flex items-center justify-center bg-gradient-to-br ${gradient} ${className}`}
      aria-label={alt}
      role="img"
    >
      <span className={`${emojiClassName} drop-shadow`}>{emoji}</span>
    </div>
  );
}
