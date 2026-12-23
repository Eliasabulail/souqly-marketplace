import type { Metadata, Viewport } from "next";
import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { BottomNav, PageMain } from "@/components/BottomNav";
import { Footer, Header } from "@/components/Header";
import { Providers } from "@/components/Providers";
import "./globals.css";

// Below-the-fold / interaction-only widgets are code-split out of the
// first-load bundle and loaded lazily.
const CartDrawer = dynamic(() => import("@/components/CartDrawer").then((m) => m.CartDrawer));
const ChatWidget = dynamic(() => import("@/components/ChatPanel").then((m) => m.ChatWidget));
const InstallPrompt = dynamic(() => import("@/components/Pwa").then((m) => m.InstallPrompt));
const ServiceWorkerRegister = dynamic(() => import("@/components/Pwa").then((m) => m.ServiceWorkerRegister));

export const metadata: Metadata = {
  title: {
    default: "Souqly — AI Marketplace | Buy & Sell with an AI Shopping Agent",
    template: "%s | Souqly",
  },
  description:
    "AliExpress-style marketplace with an AI agent: shop across many sellers, personalized gifts with instant delivery, Cash on Delivery for physical products.",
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

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Header />
          <PageMain>{children}</PageMain>
          <Footer />
          <BottomNav />
          <CartDrawer />
          <ChatWidget />
          <InstallPrompt />
          <ServiceWorkerRegister />
        </Providers>
      </body>
    </html>
  );
}
