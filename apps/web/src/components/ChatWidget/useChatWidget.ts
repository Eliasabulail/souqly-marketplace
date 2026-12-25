import { usePathname } from "next/navigation";
import { useState } from "react";

/** Floating AI button + slide-over chat, on every page. */
export function useChatWidget() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  return {
    open,
    hidden: pathname === "/chat",
    onOpen: () => setOpen(true),
    onClose: () => setOpen(false),
  };
}
