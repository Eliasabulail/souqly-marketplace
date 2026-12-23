import type { Metadata } from "next";

export const metadata: Metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <section className="py-20 text-center">
      <h1 className="text-2xl font-bold">You are offline</h1>
      <p className="mt-2 text-neutral-500">
        Souqly needs a connection to load products and chat with the AI assistant. Your cart is saved on this
        device.
      </p>
    </section>
  );
}
