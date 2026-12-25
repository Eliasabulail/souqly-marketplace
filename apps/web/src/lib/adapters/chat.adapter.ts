import type { ChatStreamEvent } from "@ai-store/shared";
import { httpPostStream } from "../http";
import { mapProduct } from "../models/catalog";

export interface ChatStreamRequest {
  message: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  shopSlug?: string;
}

/** Split an SSE buffer into complete events plus the incomplete tail. */
export function parseChatSseBuffer(buffer: string): { events: ChatStreamEvent[]; rest: string } {
  const chunks = buffer.split("\n\n");
  const rest = chunks.pop() ?? "";
  const events: ChatStreamEvent[] = [];
  for (const chunk of chunks) {
    if (!chunk.startsWith("data: ")) continue;
    try {
      events.push(JSON.parse(chunk.slice(6)) as ChatStreamEvent);
    } catch {
      /* skip a malformed event instead of killing the whole stream */
    }
  }
  return { events, rest };
}

function mapChatEvent(event: ChatStreamEvent): ChatStreamEvent {
  if (event.type === "products") {
    return { ...event, products: event.products.map(mapProduct) };
  }
  return event;
}

/** Stream one AI shopping-agent reply, yielding each server-sent event. */
export async function* streamChat(request: ChatStreamRequest): AsyncGenerator<ChatStreamEvent> {
  const res = await httpPostStream("/chat/stream", request);
  if (!res.ok || !res.body) throw new Error(`Chat API ${res.status}`);
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parsed = parseChatSseBuffer(buffer);
    buffer = parsed.rest;
    for (const event of parsed.events) yield mapChatEvent(event);
  }
  // Flush any final event that arrived without a trailing blank line.
  buffer += decoder.decode();
  if (buffer.trim()) {
    for (const event of parseChatSseBuffer(`${buffer}\n\n`).events) yield mapChatEvent(event);
  }
}
