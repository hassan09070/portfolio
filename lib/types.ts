export type Role = "user" | "assistant";

/** Transparency details attached to an assistant answer. */
export interface MessageMeta {
  model: string;
  promptTokens?: number;
  completionTokens?: number;
  contextWindow?: number;
  latencyMs?: number;
  cost?: number;
}

export interface ChatMessage {
  role: Role;
  content: string;
  /** true when the answer came from the local fallback engine */
  fallback?: boolean;
  meta?: MessageMeta;
}

export type SeedSlug =
  | "about"
  | "projects"
  | "experience"
  | "education"
  | "research";

export type ConversationSlug = "welcome" | SeedSlug;

export interface SeedChat {
  slug: SeedSlug;
  emoji: string;
  title: string;
  messages: ChatMessage[];
}

export interface ChatRequestBody {
  /** seed slug, 'welcome', or a browser-generated chat id (c-…) */
  conversationSlug: string;
  messages: ChatMessage[];
}

export type StreamEvent =
  | { type: "delta"; text: string }
  | { type: "done"; fallback: boolean; meta?: MessageMeta };

export type RateLimitScope = "session" | "ip" | "global";
