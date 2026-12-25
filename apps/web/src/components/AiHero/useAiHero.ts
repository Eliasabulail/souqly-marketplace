import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PROMPTS } from "./AiHero.constants";

/** Hero AI entry: type what you want, land in chat with it pre-asked. */
export function useAiHero() {
  const router = useRouter();
  const [q, setQ] = useState("");
  return {
    q,
    setQ,
    onSubmit: (e: FormEvent) => {
      e.preventDefault();
      router.push(`/chat${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
    },
    prompts: PROMPTS.map((p) => ({ label: p, href: `/chat?q=${encodeURIComponent(p)}` })),
  };
}
