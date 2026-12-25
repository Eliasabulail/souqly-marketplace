"use client";

import { ChatPanel } from "@/components/ChatPanel";
import { styles } from "./ChatWidget.styles";
import { useChatWidget } from "./useChatWidget";

export function ChatWidget() {
  const { open, hidden, onOpen, onClose } = useChatWidget();
  if (hidden) return null;
  return (
    <>
      <button onClick={onOpen} className={styles.openButton}>
        ✨ Ask AI
      </button>
      {open && (
        <div className={styles.overlay} onClick={onClose}>
          <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
            <div className={styles.header}>
              <h2 className={styles.title}>✨ Souqly AI Assistant</h2>
              <button onClick={onClose} className={styles.closeButton} aria-label="Close chat">
                ×
              </button>
            </div>
            <ChatPanel compact />
          </div>
        </div>
      )}
    </>
  );
}
