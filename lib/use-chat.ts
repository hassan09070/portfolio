"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChatMessage, StreamEvent } from "@/lib/types";
import { fallbackAnswer } from "@/lib/fallback";
import { easterEggReply } from "@/content/easter-eggs";
import { profile } from "@/content/profile";
import { createChat, NEW_CHAT_EVENT } from "@/lib/chat-store";

export type ChatStatus = "idle" | "streaming" | "limited";

const storageKey = (id: string) => `portfolio.chat.${id}`;

function loadStored(id: string): ChatMessage[] {
  try {
    const raw = localStorage.getItem(storageKey(id));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Chat state for one conversation.
 *
 * `fresh` (the welcome page): starts empty every visit; on the first send a
 * new chat id is created in the browser-side index and the URL is rewritten
 * to /c/<id> — like "New chat" in any chat app. Seed chats and /c/<id> pages
 * load + persist their extra turns under their own key.
 */
export function useChat(
  slug: string,
  seedMessages: ChatMessage[],
  fresh = false
) {
  const [extra, setExtra] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [hydrated, setHydrated] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const extraRef = useRef<ChatMessage[]>([]);
  const chatIdRef = useRef<string | null>(fresh ? null : slug);

  // keep a ref to the latest committed messages for post-await persistence
  useEffect(() => {
    extraRef.current = extra;
  }, [extra]);

  // rehydrate stored turns after mount (fresh chats always start empty)
  useEffect(() => {
    chatIdRef.current = fresh ? null : slug;
    const id = setTimeout(() => {
      setExtra(fresh ? [] : loadStored(slug));
      setHydrated(true);
    }, 0);
    const abort = abortRef;
    return () => {
      clearTimeout(id);
      abort.current?.abort();
    };
  }, [slug, fresh]);

  // "New chat" pressed while already on the welcome page → reset in place
  useEffect(() => {
    if (!fresh) return;
    const onNewChat = () => {
      abortRef.current?.abort();
      chatIdRef.current = null;
      setExtra([]);
      setStatus("idle");
      window.history.replaceState(null, "", "/");
    };
    window.addEventListener(NEW_CHAT_EVENT, onNewChat);
    return () => window.removeEventListener(NEW_CHAT_EVENT, onNewChat);
  }, [fresh]);

  // persist after the last state update has committed
  const persistSoon = useCallback(() => {
    setTimeout(() => {
      const id = chatIdRef.current;
      if (!id) return;
      try {
        localStorage.setItem(storageKey(id), JSON.stringify(extraRef.current));
      } catch {}
    }, 60);
  }, []);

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

      // first message in a fresh chat → create it in the sidebar index and
      // point the URL at it (refresh-safe), without remounting anything
      if (fresh && !chatIdRef.current) {
        const id = createChat(text);
        chatIdRef.current = id;
        window.history.replaceState(null, "", `/c/${id}`);
      }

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

      const history = [...seedMessages, ...extraRef.current, userMsg].map(
        (m) => ({ role: m.role, content: m.content })
      );

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            conversationSlug: chatIdRef.current ?? slug,
            messages: history,
          }),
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
              const { fallback, meta } = event;
              if (fallback || meta) {
                patchAssistant((last) => ({
                  ...last,
                  ...(fallback ? { fallback: true } : {}),
                  ...(meta ? { meta } : {}),
                }));
              }
            }
          }
        }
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
    [slug, seedMessages, status, fresh, patchAssistant, persistSoon, streamLocal]
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  return {
    messages: [...seedMessages, ...extra],
    extraCount: extra.length,
    status,
    hydrated,
    send,
    stop,
  };
}
