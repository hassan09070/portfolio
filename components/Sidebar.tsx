"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { profile } from "@/content/profile";
import { seedChats, seedSlugs } from "@/content/seed-chats";
import SidebarItem from "@/components/SidebarItem";
import {
  listChats,
  removeChat,
  type ChatMeta,
  CHATS_CHANGED_EVENT,
  NEW_CHAT_EVENT,
  START_TOUR_EVENT,
} from "@/lib/chat-store";

function IconLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      target="_blank"
      rel="noopener noreferrer"
      className="rounded-full p-1.5 text-ink-muted transition-colors duration-150 hover:text-accent"
    >
      {children}
    </a>
  );
}

export default function Sidebar({
  activeSlug,
  onNavigate,
}: {
  activeSlug: string;
  onNavigate?: () => void;
}) {
  const [recents, setRecents] = useState<ChatMeta[]>([]);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const load = () => setRecents(listChats());
    const id = setTimeout(load, 0);
    window.addEventListener(CHATS_CHANGED_EVENT, load);
    window.addEventListener("storage", load);
    return () => {
      clearTimeout(id);
      window.removeEventListener(CHATS_CHANGED_EVENT, load);
      window.removeEventListener("storage", load);
    };
  }, []);

  function handleNewChat() {
    window.dispatchEvent(new Event(NEW_CHAT_EVENT));
    onNavigate?.();
  }

  function handleDelete(id: string) {
    removeChat(id);
    if (activeSlug === id) router.push("/");
  }

  function replayTour() {
    try {
      localStorage.removeItem("portfolio.tour.done");
    } catch {}
    onNavigate?.();
    if (pathname === "/") {
      window.dispatchEvent(new Event(START_TOUR_EVENT));
    } else {
      router.push("/");
    }
  }

  return (
    <div className="flex h-full flex-col bg-bg-sidebar">
      {/* brand block */}
      <div className="px-4 pb-2 pt-5">
        <Link href="/" onClick={handleNewChat} className="flex items-center gap-3">
          <Image
            src="/avatar.png"
            alt=""
            width={36}
            height={36}
            className="rounded-full border border-line"
          />
          <span>
            <span className="block font-display text-lg font-semibold leading-tight text-ink">
              Ask {profile.firstName}
            </span>
            <span className="block text-xs text-ink-muted">
              {profile.firstName}&apos;s AI twin
            </span>
          </span>
        </Link>
      </div>

      {/* new chat */}
      <div className="px-3 pb-1 pt-2">
        <Link
          href="/"
          onClick={handleNewChat}
          data-tour="new-chat"
          className="flex w-full items-center justify-center gap-2 rounded-[10px] border border-accent px-3 py-2 text-[14px] font-medium text-accent transition-colors duration-150 hover:bg-accent-soft"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
            <path d="M12 5v14M5 12h14" />
          </svg>
          New chat
        </Link>
      </div>

      <nav
        aria-label="Conversations"
        data-tour="conversations"
        className="flex-1 overflow-y-auto px-3 py-3"
      >
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
          Conversations
        </p>
        <ul className="space-y-0.5">
          {seedSlugs.map((slug) => (
            <li key={slug}>
              <SidebarItem
                href={`/chat/${slug}`}
                emoji={seedChats[slug].emoji}
                title={seedChats[slug].title}
                active={activeSlug === slug}
                onNavigate={onNavigate}
              />
            </li>
          ))}
        </ul>

        {recents.length > 0 && (
          <>
            <p className="px-3 pb-2 pt-5 text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
              Recents
            </p>
            <ul className="space-y-0.5">
              {recents.map((chat) => (
                <li key={chat.id} className="group/item relative">
                  <SidebarItem
                    href={`/c/${chat.id}`}
                    emoji="💬"
                    title={chat.title}
                    active={activeSlug === chat.id}
                    onNavigate={onNavigate}
                  />
                  <button
                    type="button"
                    aria-label={`Delete chat: ${chat.title}`}
                    onClick={() => handleDelete(chat.id)}
                    className="absolute right-1.5 top-1/2 hidden -translate-y-1/2 rounded-md p-1 text-ink-muted hover:text-ink group-hover/item:block"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </nav>

      {/* footer */}
      <div className="border-t border-line px-4 py-4">
        <div className="mb-3 flex items-center gap-1">
          <IconLink href={profile.links.github} label="GitHub">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-1.94c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.34.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.2.66.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
            </svg>
          </IconLink>
          <IconLink href={profile.links.linkedin} label="LinkedIn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.55V9h3.57v11.45z" />
            </svg>
          </IconLink>
          <IconLink href={`mailto:${profile.email}`} label="Email">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m22 7-10 6L2 7" />
            </svg>
          </IconLink>
        </div>
        <a
          href={profile.links.resumePdf}
          target="_blank"
          rel="noopener noreferrer"
          data-tour="resume"
          className="block text-[13px] font-medium text-accent hover:underline"
        >
          Résumé (PDF) ↓
        </a>
        <Link
          href="/resume"
          className="mt-1 block text-[12px] text-ink-muted hover:text-ink hover:underline"
        >
          Prefer a classic page? →
        </Link>
        <button
          type="button"
          onClick={replayTour}
          className="mt-1 block text-[12px] text-ink-muted hover:text-ink hover:underline"
        >
          Replay the intro tour ↺
        </button>
        <p className="mt-3 text-[11px] leading-snug text-ink-muted">
          Questions you ask may be stored to improve this site.
        </p>
      </div>
    </div>
  );
}
