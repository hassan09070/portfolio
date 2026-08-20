export type Role = "user" | "assistant";

export interface ChatMessage {
  role: Role;
  content: string;
  /** true when the answer came from the local fallback engine */
  fallback?: boolean;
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
  | { type: "done"; fallback: boolean };

export type RateLimitScope = "session" | "ip" | "global";
