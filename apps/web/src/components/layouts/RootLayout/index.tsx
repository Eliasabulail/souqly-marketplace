import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { BottomNav } from "@/components/BottomNav";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PageMain } from "@/components/PageMain";
import { Providers } from "@/components/Providers";

// Below-the-fold / interaction-only widgets are code-split out of the
// first-load bundle and loaded lazily. These dynamic() declarations are
// component composition config, so they live with the layout JSX.
const CartDrawer = dynamic(() => import("@/components/CartDrawer").then((m) => m.CartDrawer));
const ChatWidget = dynamic(() => import("@/components/ChatWidget").then((m) => m.ChatWidget));
const InstallPrompt = dynamic(() => import("@/components/InstallPrompt").then((m) => m.InstallPrompt));
const ServiceWorkerRegister = dynamic(() =>
  import("@/components/ServiceWorkerRegister").then((m) => m.ServiceWorkerRegister),
);

export function RootLayout({ children }: { children: ReactNode }) {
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
