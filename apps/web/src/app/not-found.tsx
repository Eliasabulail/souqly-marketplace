import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="py-20 text-center">
      <p className="text-5xl" aria-hidden>
        🧭
      </p>
      <h1 className="mt-4 text-2xl font-extrabold">Page not found</h1>
      <p className="mx-auto mt-2 max-w-md text-neutral-500">
        This page or product may have been removed. The AI assistant can help you find an alternative.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[48px] items-center rounded-full bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700"
        >
          Back to marketplace
        </Link>
        <Link
          href="/chat"
          className="inline-flex min-h-[48px] items-center rounded-full bg-neutral-900 px-6 py-3 font-semibold text-white hover:bg-neutral-700"
        >
          Ask the AI
        </Link>
      </div>
    </section>
  );
}
