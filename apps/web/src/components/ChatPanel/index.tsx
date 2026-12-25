"use client";

import Link from "next/link";
import { ProductImage } from "@/components/ProductImage";
import { Stars } from "@/components/Stars";
import { styles } from "./ChatPanel.styles";
import type { ChatPanelProps } from "./ChatPanel.types";
import { useChatPanel } from "./useChatPanel";

export function ChatPanel({ shopSlug, compact = false }: ChatPanelProps) {
  const { messages, input, setInput, busy, bottomRef, quickPrompts, onSendPrompt, onSubmit, onAddProduct } =
    useChatPanel(shopSlug);
  return (
    <div className={`${styles.root} ${compact ? styles.rootCompact : ""}`}>
      <div className={`${styles.messages} ${compact ? styles.messagesCompact : styles.messagesPage}`}>
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? styles.messageRowUser : styles.messageRowAssistant}>
            <div className={`${styles.messageWrap} ${m.role === "user" ? "" : styles.messageWrapAssistant}`}>
              <div
                className={`${styles.bubble} ${
                  m.role === "user" ? styles.bubbleUser : styles.bubbleAssistant
                }`}
              >
                {m.displayContent}
              </div>
              {m.products && m.products.length > 0 && (
                <div className={styles.productRail}>
                  {m.products.map((p) => (
                    <div key={p.id} className={styles.productCard}>
                      <Link href={`/product/${p.slug}`}>
                        <ProductImage
                          imageUrl={p.imageUrl}
                          gradient={p.gradient}
                          emoji={p.emoji}
                          alt={p.title}
                          className={styles.productImage}
                          emojiClassName={styles.productEmoji}
                        />
                      </Link>
                      <div className={styles.productBody}>
                        <Link href={`/product/${p.slug}`} className={styles.productTitle}>
                          {p.title}
                        </Link>
                        <Stars rating={p.rating} />
                        <p className={styles.productShop}>
                          {p.shopName}
                          {p.isDigital ? " · Instant" : " · COD ok"}
                        </p>
                        <div className={styles.productFooter}>
                          <span className={styles.productPrice}>{p.priceLabel}</span>
                          <button onClick={() => onAddProduct(p)} className={styles.addButton}>
                            Add
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className={styles.quickPrompts}>
        {quickPrompts.map((q) => (
          <button key={q} onClick={() => onSendPrompt(q)} disabled={busy} className={styles.quickPrompt}>
            {q}
          </button>
        ))}
      </div>

      <form className={styles.form} onSubmit={onSubmit}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask for anything — 'gift for mom under $20'…"
          enterKeyHint="send"
          aria-label="Message the AI assistant"
          className={styles.input}
        />
        <button disabled={busy || !input.trim()} className={styles.sendButton}>
          Send
        </button>
      </form>
    </div>
  );
}
