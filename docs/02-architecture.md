# 02 — Architecture

## 1. Stack & versions

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js ≥15, App Router, TypeScript strict | `create-next-app` defaults, `src/` dir OFF |
| Styling | Tailwind CSS ≥4 | Design tokens as CSS variables (docs/05-design.md) |
| LLM | `@anthropic-ai/sdk` | Model from `ANTHROPIC_MODEL` env, default `claude-haiku-4-5`. Streaming via Messages API. Check https://docs.claude.com/en/api/overview for current SDK/model names before pinning. |
| DB | Supabase JS v2 (`@supabase/supabase-js`) | Server uses service-role key; browser uses NOTHING (all DB access is server-side) |
| Hosting | Vercel | Node runtime for `/api/chat` (SDK streaming), default settings otherwise |
| Fonts | `next/font` self-hosted | No external font CDNs |

No state library (React state + a small context is enough). No component library —
hand-rolled components per the design spec.

## 2. Folder structure (build exactly this)

```
.
├── CLAUDE.md
├── docs/
├── public/
│   ├── resume.pdf                  # owner drops their real PDF here
│   ├── avatar.png                  # owner's photo / logo mark
│   └── og.png
├── app/
│   ├── layout.tsx                  # fonts, theme class, metadata
│   ├── globals.css                 # tokens + Tailwind
│   ├── page.tsx                    # "/" → ChatShell with welcome conversation
│   ├── chat/[slug]/page.tsx        # seed conversations (about, projects, …)
│   ├── resume/page.tsx             # boring mode, statically rendered
│   └── api/
│       ├── chat/route.ts           # POST — the ONLY path to Anthropic
│       └── contact/route.ts        # POST — stores contact messages
├── components/
│   ├── ChatShell.tsx               # sidebar + main pane grid, mobile drawer state
│   ├── Sidebar.tsx
│   ├── SidebarItem.tsx
│   ├── ChatWindow.tsx              # message list + autoscroll + composer
│   ├── Message.tsx                 # user / assistant bubble, markdown rendering
│   ├── Composer.tsx
│   ├── SuggestionChips.tsx
│   ├── TypingIndicator.tsx
│   ├── ContactForm.tsx
│   └── ThemeToggle.tsx             # nice-to-have phase
├── content/                        # ← the ONLY files the owner edits
│   ├── profile.ts                  # all facts about the owner (docs/06-content.md)
│   ├── seed-chats.ts               # scripted conversations
│   └── suggestions.ts              # chips per conversation
├── lib/
│   ├── anthropic.ts                # client factory + stream helper
│   ├── prompt.ts                   # buildSystemPrompt(profile)
│   ├── fallback.ts                 # keyword answer engine
│   ├── rate-limit.ts               # Supabase-backed limiter
│   ├── supabase.ts                 # server client (service role)
│   ├── session.ts                  # anonymous session cookie helpers
│   └── types.ts                    # ChatMessage, Conversation, Profile…
├── supabase/
│   └── migrations/0001_init.sql
├── middleware.ts                   # sets session cookie if missing
├── .env.example
└── package.json
```

## 3. Data flow

### 3.1 Opening a seed chat (free, instant)
```
Browser → GET /chat/projects
  → server component reads content/seed-chats.ts
  → renders messages statically (no DB, no LLM)
```

### 3.2 Sending a live message
```
Browser (ChatWindow)
  │ POST /api/chat  { conversationSlug, messages:[…history…, {role:'user', content}] }
  ▼
app/api/chat/route.ts
  1. read session cookie (middleware guarantees it) + IP
  2. rate-limit check (lib/rate-limit.ts → Supabase RPC)      ── fail → 429 JSON
  3. sanitize/trim input (max 1,000 chars, strip control chars)
  4. build system prompt from content/profile.ts (lib/prompt.ts)
  5. call Anthropic streaming (lib/anthropic.ts)
       └ on ANY error/timeout → lib/fallback.ts → stream local answer
  6. stream text/event-stream back to browser
  7. after stream ends: fire-and-forget insert into message_logs
  ▼
Browser appends streamed tokens to the last assistant message
```

Client-side conversation state lives in React state, mirrored to `localStorage` under
`portfolio.chat.<slug>` so a refresh keeps the visitor's conversation. Seed messages are
re-hydrated from content, user-added turns from localStorage. (Supabase logging is for
the OWNER's analytics, not for restoring visitor sessions.)

### 3.3 Response contract for /api/chat

Streaming success: `Content-Type: text/event-stream`, events:
```
data: {"type":"delta","text":"..."}
data: {"type":"done","fallback":false}
```
Errors are still HTTP 200 with a streamed fallback answer whenever possible.
Only rate limiting returns a non-200:
```
429 {"error":"rate_limited","scope":"session"|"ip"|"global","message":"…friendly text…"}
```

## 4. Key design decisions & rationale

1. **System-prompt-stuffing over RAG.** One person's profile is ~2–4k tokens. Retrieval
   adds infra and failure modes for zero quality gain at this scale.
2. **Server-only Supabase.** The browser never gets even the anon key — removes the whole
   class of RLS-misconfiguration leaks. All DB writes happen in route handlers.
3. **Seed chats as static content, not DB rows.** Version-controlled, code-reviewed,
   instant, free, and they double as the fallback corpus.
4. **Session = httpOnly cookie with a random UUID** set in `middleware.ts`. No auth, no
   fingerprinting. Hash IPs with a salt before storing.
5. **Node runtime (not Edge) for /api/chat** — simplest path for the Anthropic SDK's
   streaming; Vercel function `maxDuration` set to 60.
