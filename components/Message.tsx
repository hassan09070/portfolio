"use client";

import { useState } from "react";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { profile } from "@/content/profile";
import type { ChatMessage } from "@/lib/types";
import MessageDetails from "@/components/MessageDetails";

export default function Message({
  message,
  streaming,
}: {
  message: ChatMessage;
  streaming?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  if (message.role === "user") {
    return (
      <div className="msg-enter flex justify-end">
        <div
          className="max-w-[85%] rounded-[16px] rounded-br-[4px] bg-accent-soft px-4 py-2.5 text-ink"
        >
          <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="msg-enter group">
      <div className="mb-1.5 flex items-center gap-2">
        <Image
          src="/avatar.png"
          alt=""
          width={24}
          height={24}
          className="rounded-full border border-line"
        />
        <span className="text-[13px] font-semibold text-ink">
          {profile.firstName}&apos;s AI
        </span>
        {message.fallback && (
          <span className="rounded-full border border-amber px-2 py-px text-[10px] font-medium text-amber">
            offline mode
          </span>
        )}
      </div>
      <div className={`prose-chat text-ink ${streaming ? "stream-cursor" : ""}`}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          skipHtml
          components={{
            a: (props) => (
              <a {...props} target="_blank" rel="noopener noreferrer" />
            ),
          }}
        >
          {message.content}
        </ReactMarkdown>
      </div>
      {!streaming && message.meta && <MessageDetails meta={message.meta} />}
      {!streaming && message.content && (
        <div className="mt-1 flex opacity-0 transition-opacity duration-150 group-hover:opacity-100">
          <button
            type="button"
            onClick={copy}
            aria-label="Copy message"
            className="rounded-md px-1.5 py-0.5 text-[11px] text-ink-muted hover:bg-bg-sidebar hover:text-ink"
          >
            {copied ? "Copied ✓" : "Copy"}
          </button>
        </div>
      )}
    </div>
  );
}
