"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Sidebar from "@/components/Sidebar";
import ChatWindow from "@/components/ChatWindow";
import Tour from "@/components/Tour";
import type { ChatMessage, SeedSlug } from "@/lib/types";
import { seedChats } from "@/content/seed-chats";
import { profile } from "@/content/profile";
import { chatTitle, CHATS_CHANGED_EVENT } from "@/lib/chat-store";

export default function ChatShell({
  slug,
  seedMessages,
}: {
  slug: string;
  seedMessages: ChatMessage[];
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const seed = seedChats[slug as SeedSlug];

  // mobile-header title; user-created chats get theirs from the browser index
  const [dynTitle, setDynTitle] = useState("Chat");
  useEffect(() => {
    if (slug === "welcome" || seed) return;
    const load = () => setDynTitle(chatTitle(slug) ?? "Chat");
    const id = setTimeout(load, 0);
    window.addEventListener(CHATS_CHANGED_EVENT, load);
    return () => {
      clearTimeout(id);
      window.removeEventListener(CHATS_CHANGED_EVENT, load);
    };
  }, [slug, seed]);

  const title =
    slug === "welcome"
      ? `Ask ${profile.firstName}`
      : seed
        ? `${seed.emoji} ${seed.title}`
        : dynTitle;

  // Esc closes drawer; simple focus trap while open
  useEffect(() => {
    if (!drawerOpen) return;
    const drawer = drawerRef.current;
    const focusables = drawer?.querySelectorAll<HTMLElement>(
      'a, button, [tabindex]:not([tabindex="-1"])'
    );
    focusables?.[0]?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        return;
      }
      if (e.key === "Tab" && focusables && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const handleSidebarForTour = useCallback((open: boolean) => {
    setDrawerOpen(open);
  }, []);

  return (
    <div className="flex h-dvh overflow-hidden">
      {/* desktop sidebar */}
      <aside className="hidden w-[280px] shrink-0 border-r border-line md:block">
        <Sidebar activeSlug={slug} />
      </aside>

      {/* mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/40"
            onClick={() => setDrawerOpen(false)}
          />
          <div
            ref={drawerRef}
            className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] shadow-xl transition-transform duration-200 ease-out"
          >
            <Sidebar activeSlug={slug} onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}

      {/* main pane */}
      <main className="flex min-w-0 flex-1 flex-col">
        {/* mobile header */}
        <header className="flex items-center gap-3 border-b border-line px-4 py-3 md:hidden">
          <button
            type="button"
            aria-label="Open navigation"
            onClick={() => setDrawerOpen(true)}
            className="rounded-md p-1 text-ink"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>
          </button>
          <h2 className="truncate text-[15px] font-semibold text-ink">{title}</h2>
        </header>
        <div className="min-h-0 flex-1">
          <ChatWindow slug={slug} seedMessages={seedMessages} />
        </div>
      </main>

      {/* first-visit guided tour (welcome page only) */}
      {slug === "welcome" && <Tour onSidebarChange={handleSidebarForTour} />}
    </div>
  );
}
