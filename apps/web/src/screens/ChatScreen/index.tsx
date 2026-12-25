"use client";

import { Suspense } from "react";
import { ChatPanel } from "@/components/ChatPanel";
import { styles } from "./ChatScreen.styles";
import { useChatScreen } from "./useChatScreen";

function ChatScreenContent() {
  const { shop, subtitle } = useChatScreen();

  return (
    <div className={styles.root}>
      <h1 className={styles.title}>✨ AI Shopping Assistant</h1>
      <p className={styles.subtitle}>{subtitle}</p>
      <div className={styles.panelWrap}>
        <ChatPanel shopSlug={shop} compact />
      </div>
    </div>
  );
}

export function ChatScreen() {
  return (
    <Suspense fallback={<p className={styles.loadingText}>Loading assistant…</p>}>
      <ChatScreenContent />
    </Suspense>
  );
}
