"use client";

// Browser-only store for user-created chats (no database — everything lives
// in localStorage). Messages themselves are stored by use-chat under
// `portfolio.chat.<id>`; this module keeps the sidebar index.

export interface ChatMeta {
  id: string;
  title: string;
  ts: number;
}

const INDEX_KEY = "portfolio.chats.index";
export const CHATS_CHANGED_EVENT = "portfolio:chats-changed";
export const NEW_CHAT_EVENT = "portfolio:new-chat";
export const START_TOUR_EVENT = "portfolio:start-tour";

function emit(): void {
  window.dispatchEvent(new Event(CHATS_CHANGED_EVENT));
}

export function listChats(): ChatMeta[] {
  try {
    const raw = localStorage.getItem(INDEX_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveIndex(chats: ChatMeta[]): void {
  try {
    localStorage.setItem(INDEX_KEY, JSON.stringify(chats));
  } catch {}
  emit();
}

/** Register a new chat titled after its first message; returns the chat id. */
export function createChat(firstMessage: string): string {
  const id = `c-${crypto.randomUUID().slice(0, 13)}`;
  const title =
    firstMessage.trim().slice(0, 40) + (firstMessage.trim().length > 40 ? "…" : "");
  saveIndex([{ id, title: title || "New chat", ts: Date.now() }, ...listChats()]);
  return id;
}

export function removeChat(id: string): void {
  saveIndex(listChats().filter((c) => c.id !== id));
  try {
    localStorage.removeItem(`portfolio.chat.${id}`);
  } catch {}
}

export function chatTitle(id: string): string | null {
  return listChats().find((c) => c.id === id)?.title ?? null;
}
