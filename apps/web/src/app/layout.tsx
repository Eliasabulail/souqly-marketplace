import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { RootLayout } from "@/components/layouts/RootLayout";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Souqly — AI Marketplace | Buy & Sell with an AI Shopping Agent",
    template: "%s | Souqly",
  },
  description:
    "Marketplace with an AI agent: shop across many sellers, personalized gifts with instant delivery, Cash on Delivery for physical products.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Souqly" },
  openGraph: {
    type: "website",
    siteName: "Souqly",
    title: "Souqly — AI Marketplace",
    description:
      "Shop across many sellers, or tell the AI what you want and it finds, compares and carts it for you.",
  },
  twitter: { card: "summary" },
};
export const viewport: Viewport = {
  themeColor: "#ea580c",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function Layout({ children }: { children: ReactNode }) {
  return <RootLayout>{children}</RootLayout>;
}
