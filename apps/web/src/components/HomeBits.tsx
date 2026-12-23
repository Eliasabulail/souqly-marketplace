"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const PROMPTS = [
  "Gift for my dad who loves fishing, under $15",
  "Wireless earbuds under $25",
  "Birthday gift for a 5 year old",
  "Home upgrades under $20",
];

/** Hero AI entry: type what you want, land in chat with it pre-asked. */
export function AiHero() {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <div className="mx-auto mt-5 max-w-2xl sm:mt-6">
      <form
        className="flex overflow-hidden rounded-full bg-white shadow-lg ring-1 ring-black/10"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(`/chat${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
        }}
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          enterKeyHint="send"
          placeholder="Tell the AI what you want…"
          aria-label="Ask the AI shopping assistant"
          className="min-h-[52px] min-w-0 flex-1 px-4 text-base text-neutral-900 outline-none sm:px-5 sm:py-3.5 sm:text-base"
        />
        <button className="shrink-0 bg-neutral-900 px-4 font-semibold text-white hover:bg-neutral-700 sm:px-5">
          ✨ Ask AI
        </button>
      </form>
      <div className="no-scrollbar -mx-4 mt-3 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0">
        {PROMPTS.map((p) => (
          <Link
            key={p}
            href={`/chat?q=${encodeURIComponent(p)}`}
            className="flex min-h-[40px] shrink-0 snap-start items-center whitespace-nowrap rounded-full bg-white/85 px-3.5 text-xs font-medium text-neutral-800 ring-1 ring-black/10 hover:bg-white sm:min-h-0 sm:py-1.5"
          >
            {p}
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Flash-deals countdown to midnight. */
export function Countdown() {
  const [left, setLeft] = useState("");
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const ms = end.getTime() - now.getTime();
      const h = Math.floor(ms / 3600000);
      const m = Math.floor((ms % 3600000) / 60000);
      const s = Math.floor((ms % 60000) / 1000);
      setLeft(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="rounded-lg bg-red-600 px-2.5 py-1 font-mono text-sm font-bold text-white">
      {left || "--:--:--"}
    </span>
  );
}
