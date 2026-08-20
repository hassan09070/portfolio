"use client";

import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";

const MAX_CHARS = 1000;

export default function Composer({
  onSend,
  onStop,
  streaming,
  offline,
}: {
  onSend: (text: string) => void;
  onStop: () => void;
  streaming: boolean;
  offline: boolean;
}) {
  const [text, setText] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  // autogrow 1 → 6 rows
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 6 * 24 + 16)}px`;
  }, [text]);

  function submit() {
    const t = text.trim();
    if (!t || streaming) return;
    setText("");
    onSend(t);
  }

  return (
    <div
      data-tour="composer"
      className="rounded-[16px] border border-line bg-bg-elevated shadow-sm"
    >
      <div className="flex items-end gap-2 p-2.5">
        <textarea
          ref={ref}
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          rows={1}
          maxLength={MAX_CHARS}
          placeholder={
            offline
              ? "You're offline — the seed chats still work"
              : `Ask me anything about ${profile.firstName}…`
          }
          aria-label="Message"
          className="max-h-40 flex-1 resize-none bg-transparent px-2 py-1.5 leading-6 text-ink outline-none placeholder:text-ink-muted focus-visible:outline-none"
        />
        {streaming ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="Stop generating"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-contrast transition-transform duration-150 hover:scale-105"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <rect x="5" y="5" width="14" height="14" rx="2" />
            </svg>
          </button>
        ) : (
          <button
            type="button"
            onClick={submit}
            disabled={!text.trim()}
            aria-label="Send message"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-contrast transition-transform duration-150 hover:scale-105 disabled:opacity-40"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m22 2-7 20-4-9-9-4Z" />
              <path d="M22 2 11 13" />
            </svg>
          </button>
        )}
      </div>
      {text.length >= 800 && (
        <p className="px-4 pb-2 text-right text-[11px] text-ink-muted">
          {text.length}/{MAX_CHARS}
        </p>
      )}
    </div>
  );
}
