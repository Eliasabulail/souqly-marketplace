"use client";

import Link from "next/link";
import { styles } from "./AiHero.styles";
import { useAiHero } from "./useAiHero";

export function AiHero() {
  const { q, setQ, onSubmit, prompts } = useAiHero();
  return (
    <div className={styles.root}>
      <form className={styles.form} onSubmit={onSubmit}>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          enterKeyHint="send"
          placeholder="Tell the AI what you want…"
          aria-label="Ask the AI shopping assistant"
          className={styles.input}
        />
        <button className={styles.submitButton}>✨ Ask AI</button>
      </form>
      <div className={styles.prompts}>
        {prompts.map((p) => (
          <Link key={p.label} href={p.href} className={styles.promptLink}>
            {p.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
