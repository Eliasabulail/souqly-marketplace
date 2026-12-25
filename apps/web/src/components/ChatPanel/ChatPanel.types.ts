import type { Product } from "@ai-store/shared";

export interface ChatPanelProps {
  shopSlug?: string;
  compact?: boolean;
}

export interface ChatMessageView {
  role: "user" | "assistant";
  content: string;
  products?: Product[];
}
