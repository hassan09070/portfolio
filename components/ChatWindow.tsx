"use client";

import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { suggestions } from "@/content/suggestions";
import { useChat } from "@/lib/use-chat";
import type { ChatMessage } from "@/lib/types";
import Message from "@/components/Message";
import Composer from "@/components/Composer";
import SuggestionChips from "@/components/SuggestionChips";
import TypingIndicator from "@/components/TypingIndicator";
import ContactForm from "@/components/ContactForm";
import CodeRain from "@/components/CodeRain";

const CONTACT_INTENT = /how can i contact|contact (him|hassan)|leave.*message/i;

function TypedGreeting() {
  const full = `Hi — I'm ${profile.firstName}'s AI.`;
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    let i = 0;
    const id = setInterval(
      () => {
        i = reduced ? full.length : i + 1;
        setShown(i);
        if (i >= full.length) clearInterval(id);
      },
      reduced ? 0 : 45
    );
    return () => clearInterval(id);
  }, [full.length]);

  return (
    <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
      {full.slice(0, shown)}
      {shown < full.length && <span className="stream-cursor" aria-hidden />}
    </h1>
  );
}

export default function ChatWindow({
  slug,
  seedMessages,
}: {
  slug: string;
  seedMessages: ChatMessage[];
}) {
  const { messages, extraCount, status, hydrated, send, stop } = useChat(
    slug,
    seedMessages,
    slug === "welcome" // welcome is always a fresh chat, like "New chat"
  );
  const [offline, setOffline] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const streaming = status === "streaming";
  const isWelcome = slug === "welcome" && messages.length === 0;

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    const id = setTimeout(update, 0);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      clearTimeout(id);
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, streaming]);

  function handleSend(text: string) {
    if (CONTACT_INTENT.test(text)) setShowContact(true);
    send(text);
  }

  // chips: welcome hero chips before first message; per-chat chips after answers
  const chips =
    (suggestions as Record<string, string[] | undefined>)[slug] ?? [];
  const lastIsAssistant = messages[messages.length - 1]?.role === "assistant";
  const showChips =
    !streaming && (isWelcome || (lastIsAssistant && status !== "limited"));

  return (
    <div className="relative flex h-full flex-col">
      {isWelcome && <CodeRain />}
      <div className="relative flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[46rem] px-4 pb-6 pt-8 sm:px-6">
          {isWelcome ? (
            <div className="flex min-h-[55vh] flex-col items-start justify-center gap-4">
              <TypedGreeting />
              <p className="chip-rise text-[15px] text-ink-muted" style={{ animationDelay: "200ms" }}>
                Ask me anything about {profile.firstName} — his research, his
                projects, or what he&apos;s looking for next.
              </p>
              <SuggestionChips chips={chips} onPick={handleSend} animate />
            </div>
          ) : (
            <div
              className="space-y-6"
              aria-live="polite"
              aria-relevant="additions text"
            >
              {messages.map((m, i) => (
                <Message
                  key={i}
                  message={m}
                  streaming={
                    streaming && i === messages.length - 1 && m.role === "assistant"
                  }
                />
              ))}
              {streaming &&
                messages[messages.length - 1]?.role === "user" && (
                  <TypingIndicator />
                )}
              {showContact && hydrated && (
                <div className="msg-enter">
                  <ContactForm />
                </div>
              )}
              {showChips && extraCount === 0 && chips.length > 0 && (
                <SuggestionChips chips={chips} onPick={handleSend} />
              )}
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      <div className="sticky bottom-0 bg-bg pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1">
        <div className="mx-auto w-full max-w-[46rem] px-4 sm:px-6">
          <Composer
            onSend={handleSend}
            onStop={stop}
            streaming={streaming}
            offline={offline}
          />
          <p className="pt-2 text-center text-[11px] text-ink-muted">
            AI answers may be imperfect ·{" "}
            <a
              href={profile.links.resumePdf}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-ink"
            >
              résumé PDF
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
