# 09 — Build Plan (execute in order; commit after each phase)

Gate for every phase: `npm run lint && npx tsc --noEmit && npm run build` all pass.

## Phase 0 — Scaffold
- `npx create-next-app@latest` (TS, Tailwind, App Router, ESLint, no src/)
- Install: `@anthropic-ai/sdk @supabase/supabase-js react-markdown remark-gfm zod`
- Add `.env.example`, `.gitignore` check, fonts via `next/font`, tokens in
  `globals.css` per docs/05, empty folder structure per docs/02.
- Gate: blank page renders with correct background + fonts.

## Phase 1 — Static shell + content
- `lib/types.ts`, `content/profile.ts`, `content/seed-chats.ts`,
  `content/suggestions.ts` with placeholder data (every personal value tagged
  `TODO(owner)`).
- ChatShell, Sidebar, SidebarItem, ChatWindow (static), Message (markdown), Composer
  (non-functional), SuggestionChips.
- Routes: `/` (welcome), `/chat/[slug]` (seed chats via `generateStaticParams`),
  404 for unknown slugs.
- Mobile drawer works. Gate: all six conversations browsable on desktop + 380px,
  keyboard navigable.

## Phase 2 — Fallback brain (before the real one!)
- `lib/fallback.ts` per docs/04 §2 + `content/easter-eggs.ts`.
- Wire Composer → local answering only (no network): send → typing dots → word-by-word
  fallback answer → chips. Persist turns to localStorage.
- Gate: site is a fully working "dumb" portfolio bot with zero backend. This is also
  the permanent degraded mode.

## Phase 3 — Backend
- `middleware.ts` (session cookie), `lib/session.ts`, `lib/supabase.ts`.
- `supabase/migrations/0001_init.sql` per docs/03; run against a real Supabase project.
- `lib/rate-limit.ts` (RPC wrapper, fail-open→fallback).
- `app/api/chat/route.ts`: validation (zod) → shortcuts → rate limits → **fallback
  streamed over SSE** (still no Anthropic). Client `useChat` switches from local calls
  to the API. Logging inserts work.
- Gate: network tab shows SSE; 11th message in an hour → 429 friendly message; rows
  appear in `message_logs`.

## Phase 4 — The real brain
- `lib/prompt.ts` (system prompt from profile), `lib/anthropic.ts` (streaming, 25s
  timeout, error→fallback).
- Route: try Anthropic, fallback on any failure; `fallback` flag in the `done` event;
  amber "offline mode" tag renders on fallback messages.
- Gate: acceptance criteria 3, 4, 6 from docs/01 pass (grounded answers, kill the key →
  still works, injection strings behave).

## Phase 5 — Boring mode + contact + polish
- `/resume` page from profile data + print CSS; sidebar footer links; robots/metadata/OG.
- `app/api/contact/route.ts` + ContactForm (opened via "How can I contact him?" chip).
- Error/empty/offline states per docs/05 §4; `aria-live`; reduced motion.
- Gate: full production checklist in docs/08 §5 except the deploy-specific items.

## Phase 6 — Deploy
- Vercel + env vars + domain per docs/08; run the whole production checklist; write
  README (architecture diagram, screenshots, "why I built my portfolio as a chat app").

## Phase 7 — Nice-to-haves (optional, in this order)
1. Theme toggle 2. ⌘K palette 3. 👍/👎 feedback → `message_logs` 4. Vercel Analytics
