# Ask Hassan — an AI-chat portfolio

A portfolio website that *is* a chat app. Instead of scrolling a static page, visitors
talk to an AI twin of **M. Hassan Shahzad** — grounded strictly in his résumé — with
pre-seeded conversations acting as the classic portfolio sections.

Built with **Next.js (App Router) + TypeScript + Tailwind CSS** and a free
**OpenRouter** model (streaming). **Supabase is optional** — without it, rate
limiting runs in-memory and logging is skipped; the site works with zero paid
services and zero databases.

## How it works

```
Browser ──POST /api/chat──▶ route handler
                              ├─ zod validation + sanitization
                              ├─ local shortcuts (greetings, /help, /joke, sudo hire me) — free
                              ├─ rate limits (session / IP / global) — in-memory, or Supabase if configured
                              ├─ LLM streaming via OpenRouter (system prompt built from content/profile.ts)
                              │    └─ on ANY error/timeout → local keyword fallback engine
                              └─ SSE stream back (+ Supabase logging when configured)
```

Key properties:

- **The site never breaks.** No API key, Supabase down, network gone — the local
  keyword-matching fallback engine (`lib/fallback.ts`) still answers, tagged
  "offline mode". Kill switch: `FALLBACK_ONLY=true`.
- **The API key never reaches the browser.** All LLM and Supabase access is
  server-side only.
- **Seed chats are hardcoded** in `content/seed-chats.ts` — instant, free, versioned.
- **All personal content lives in `content/`** (`profile.ts`, `seed-chats.ts`,
  `suggestions.ts`). Zero personal facts inside components. `/resume` ("boring mode")
  renders a printable classic page from the same data.
- **Grounded answers.** The system prompt forbids inventing facts; prompt injection
  gets a playful deflection and is flagged in the logs.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in keys (optional — site works without them)
npm run dev
```

Without `OPENROUTER_API_KEY` the chat runs in fallback mode; without Supabase vars,
rate limiting runs in-memory and logging is skipped. Both are optional.

## Deployment

Import the repo into Vercel and set `OPENROUTER_API_KEY` (get a free key at
openrouter.ai/keys), `IP_HASH_SALT`, and `NEXT_PUBLIC_SITE_URL`. That's it — no
database required. To add analytics/exact rate limits later, create a Supabase
project, run `supabase/migrations/0001_init.sql`, and add the two Supabase vars
(see [docs/08-deployment.md](docs/08-deployment.md)).

## Quality gates

```bash
npm run lint && npx tsc --noEmit && npm run build
```

Full specs live in [docs/](docs/) — requirements, architecture, database, API,
design system, content model, security, deployment, and the phased build plan.
