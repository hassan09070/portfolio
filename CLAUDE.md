# CLAUDE.md — AI Portfolio Project

> **Implementation deviations from the original spec (intentional, owner-approved):**
> - LLM is **OpenRouter** (free models, `lib/llm.ts`), not the Anthropic SDK.
>   Env: `OPENROUTER_API_KEY` + `OPENROUTER_MODEL`.
> - **Supabase is optional.** Without it, rate limiting is in-memory
>   (`lib/rate-limit.ts`), logging is skipped, and the contact form returns 503
>   so the UI points to email. Everything else in the docs still applies.
> - Theme is neon-yellow-on-dark by default (`.dark` class), light mode optional.

This file gives Claude Code the context it needs to build this project correctly.
Read this file first, then read the docs in `/docs` in numeric order before writing any code.

## What we are building

A personal portfolio website for a software engineer, designed as an **AI chat interface**
(inspired by claude.ai's layout, but with its own distinct branding). Instead of scrolling a
static page, visitors chat with an AI twin of the owner. A sidebar contains pre-seeded
conversations (About, Projects, Experience, Education, Research) that double as normal
navigation. Freeform questions are answered by the Anthropic API with the owner's résumé
embedded in the system prompt. If the API is unavailable or rate limits are hit, a keyword
fallback answers from hardcoded content so the site NEVER breaks.

## Tech stack (do not deviate without asking)

- **Framework:** Next.js 15+ (App Router) + TypeScript + Tailwind CSS
- **LLM:** Anthropic API (`@anthropic-ai/sdk`), model `claude-haiku-4-5` by default
  (configurable via env var). Streaming responses.
  Verify current model names/SDK usage at https://docs.claude.com/en/api/overview
- **Database:** Supabase (Postgres) — conversation logging, rate limiting, contact messages
- **Hosting:** Vercel (the chat route runs as a serverless function)
- **No other paid services.** No Redis, no vector DB, no auth provider. Visitors are
  anonymous (cookie session id). RAG is intentionally NOT used — the owner's profile fits
  in the system prompt.

## Golden rules

1. **The API key never reaches the browser.** All Anthropic calls go through
   `app/api/chat/route.ts`. `ANTHROPIC_API_KEY` is server-only. Never prefix it with
   `NEXT_PUBLIC_`.
2. **Never break the site.** Every LLM call is wrapped with a fallback to the local
   keyword-matching engine (`lib/fallback.ts`). API down ≠ site down.
3. **Seed chats are hardcoded**, not generated. They live in `content/` and render
   instantly with zero API cost. Only *new* user questions hit the API.
4. **All personal content lives in `content/profile.ts` and `content/seed-chats.ts`.**
   Zero personal facts hardcoded inside components. The owner edits only `content/`.
5. **Branding:** inspired by claude.ai's *layout*, not a clone. Do NOT use the name
   "Claude", Anthropic's logo, or their exact color palette. Follow `docs/05-design.md`.
6. **Rate limit everything** (per-session, per-IP, and a global daily cap) via Supabase.
   See `docs/07-security.md`.
7. **Mobile first.** The chat UI must be fully usable on a 380px screen (collapsible
   sidebar, sticky composer).
8. **Every response about the owner must come from `content/`** — the system prompt
   forbids inventing facts. If the answer isn't in the profile, the AI says so and offers
   the contact link.

## Commands

```bash
npm run dev          # local dev
npm run build        # production build — must pass before any commit
npm run lint         # eslint — must pass
npx tsc --noEmit     # type check — must pass
```

## Repo layout (target)

See `docs/02-architecture.md` for the full tree. Summary:

```
app/            → routes (page.tsx, chat/[slug], api/chat, api/contact)
components/     → UI (Sidebar, ChatWindow, Message, Composer, SuggestionChips…)
content/        → profile.ts, seed-chats.ts, suggestions.ts  ← owner-editable
lib/            → anthropic.ts, supabase.ts, rate-limit.ts, fallback.ts, prompt.ts
supabase/       → migrations/*.sql
docs/           → these specs
```

## Build order

Follow `docs/09-build-plan.md` phase by phase. Do not start Phase N+1 until Phase N
builds, lints, and type-checks. Commit at the end of each phase.

## Docs index

| File | Contents |
|---|---|
| docs/01-requirements.md | Features, user stories, acceptance criteria |
| docs/02-architecture.md | Stack, folder structure, data flow diagrams |
| docs/03-database.md | Supabase schema, SQL migrations, RLS policies |
| docs/04-api.md | Chat endpoint, streaming, fallback engine, contact endpoint |
| docs/05-design.md | Design system, layout spec, component specs, states |
| docs/06-content.md | profile.ts / seed-chats.ts shapes, system prompt template |
| docs/07-security.md | Key handling, rate limiting, prompt injection, abuse, spend caps |
| docs/08-deployment.md | Supabase setup, Vercel setup, env vars, domains, checklist |
| docs/09-build-plan.md | Phased task list with acceptance gates |
