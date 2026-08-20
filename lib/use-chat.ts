"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChatMessage, ConversationSlug, StreamEvent } from "@/lib/types";
import { fallbackAnswer } from "@/lib/fallback";
import { easterEggReply } from "@/content/easter-eggs";
import { profile } from "@/content/profile";

export type ChatStatus = "idle" | "streaming" | "limited";

const storageKey = (slug: ConversationSlug) => `portfolio.chat.${slug}`;

function loadStored(slug: ConversationSlug): ChatMessage[] {
  try {
    const raw = localStorage.getItem(storageKey(slug));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useChat(slug: ConversationSlug, seedMessages: ChatMessage[]) {
  const [extra, setExtra] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [hydrated, setHydrated] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const extraRef = useRef<ChatMessage[]>([]);

  // keep a ref to the latest committed messages for post-await persistence
  useEffect(() => {
    extraRef.current = extra;
  }, [extra]);

  // rehydrate visitor turns from localStorage after mount (async to avoid a
  // sync setState inside the effect body)
  useEffect(() => {
    const abort = abortRef;
    const id = setTimeout(() => {
      setExtra(loadStored(slug));
      setHydrated(true);
    }, 0);
    return () => {
      clearTimeout(id);
      abort.current?.abort();
    };
  }, [slug]);

  // persist after the last state update has committed (the ref is synced in
  // an effect, so read it on the next tick)
  const persistSoon = useCallback(() => {
    setTimeout(() => {
      try {
        localStorage.setItem(
          storageKey(slug),
          JSON.stringify(extraRef.current)
        );
      } catch {}
    }, 60);
  }, [slug]);

  /** Append a delta to the last assistant message (creating it if needed). */
  const patchAssistant = useCallback(
    (updater: (last: ChatMessage) => ChatMessage) => {
      setExtra((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        if (last?.role === "assistant") {
          next[next.length - 1] = updater(last);
        } else {
          next.push(updater({ role: "assistant", content: "" }));
        }
        return next;
      });
    },
    []
  );

  /** Stream a locally generated answer word-by-word (offline / easter eggs). */
  const streamLocal = useCallback(
    async (answer: string, fallback: boolean) => {
      setStatus("streaming");
      const words = answer.split(/(\s+)/);
      for (const w of words) {
        if (!w) continue;
        patchAssistant((last) => ({ ...last, content: last.content + w, fallback }));
        await new Promise((r) => setTimeout(r, 18));
      }
      setStatus("idle");
      persistSoon();
    },
    [patchAssistant, persistSoon]
  );

  const send = useCallback(
    async (text: string) => {
      if (status === "streaming") return;
      const userMsg: ChatMessage = { role: "user", content: text };
      setExtra((prev) => [...prev, userMsg]);

      // easter eggs answered locally, zero cost
      const egg = easterEggReply(text);
      if (egg) {
        await new Promise((r) => setTimeout(r, 250));
        await streamLocal(egg, false);
        return;
      }

      // hard offline → local fallback engine
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        await new Promise((r) => setTimeout(r, 250));
        await streamLocal(fallbackAnswer(text), true);
        return;
      }

      setStatus("streaming");
      const controller = new AbortController();
      abortRef.current = controller;

      const history = [...seedMessages, ...extraRef.current].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ conversationSlug: slug, messages: history }),
          signal: controller.signal,
        });

        if (res.status === 429) {
          const body = await res.json().catch(() => null);
          const msg =
            body?.message ??
            `Whoa — you've hit the message limit for now. The seed chats in the sidebar still work, and you can always email ${profile.email} directly.`;
          setExtra((prev) => [...prev, { role: "assistant", content: msg }]);
          setStatus("limited");
          persistSoon();
          return;
        }

        if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let sawDone = false;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            const data = line.replace(/^data:\s*/, "").trim();
            if (!data) continue;
            let event: StreamEvent;
            try {
              event = JSON.parse(data);
            } catch {
              continue;
            }
            if (event.type === "delta") {
              patchAssistant((last) => ({
                ...last,
                content: last.content + event.text,
              }));
            } else if (event.type === "done") {
              sawDone = true;
              if (event.fallback) {
                patchAssistant((last) => ({ ...last, fallback: true }));
              }
            }
          }
        }
        // if the stream cut off before a done event, keep whatever arrived
        void sawDone;
        setStatus("idle");
        persistSoon();
      } catch (err) {
        if ((err as Error).name === "AbortError") {
          setStatus("idle");
          persistSoon();
          return;
        }
        // network / server totally unreachable → client-side fallback engine
        await streamLocal(fallbackAnswer(text), true);
      }
    },
    [slug, seedMessages, status, patchAssistant, persistSoon, streamLocal]
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const clear = useCallback(() => {
    setExtra([]);
    try {
      localStorage.removeItem(storageKey(slug));
    } catch {}
  }, [slug]);

  return {
    messages: [...seedMessages, ...extra],
    extraCount: extra.length,
    status,
    hydrated,
    send,
    stop,
    clear,
  };
}
