"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Route-level error boundary. Keeps the shell (header/nav) alive. */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="py-20 text-center">
      <h1 className="text-2xl font-extrabold">Something went wrong</h1>
      <p className="mx-auto mt-2 max-w-md text-neutral-500">
        This page hit a problem loading. Your cart is saved on this device.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-[48px] items-center rounded-full bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex min-h-[48px] items-center rounded-full bg-white px-6 py-3 font-semibold ring-1 ring-black/10 hover:bg-neutral-50"
        >
          Back to marketplace
        </Link>
      </div>
    </section>
  );
}
