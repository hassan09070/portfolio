# Ask Hassan — an AI-chat portfolio

A portfolio website that *is* a chat app. Instead of scrolling a static page, visitors
talk to an AI twin of **M. Hassan Shahzad** — grounded strictly in his résumé — with
pre-seeded conversations acting as the classic portfolio sections.

🔗 **[Live site](https://portfolio-nine-blush-kxs5umenr8.vercel.app)**

Built with **Next.js (App Router) + TypeScript + Tailwind CSS** and a free
**OpenRouter** model (streaming). **Supabase is optional** — without it, rate
limiting runs in-memory and logging is skipped; the site works with zero paid
services and zero databases.

---

## 🚧 Status: beta

**The site is live and fully usable, but the knowledge base is still being compiled.**

The AI answers only from a curated content set in [`content/`](content) — it is
deliberately not allowed to invent anything it hasn't been given. That grounding is
what keeps answers trustworthy, but it also means **coverage is currently narrow**.
Right now the model reliably handles background, projects, experience, education and
research; ask something outside that and it will tell you it doesn't know rather than
guess.

Work in progress:

- Expanding `profile.ts` — more projects, deeper technical detail per role, the
  full publication record
- Growing the FAQ beyond its current handful of entries
- Feeding real visitor questions back in, so common asks stop hitting "I don't know"

**Expect gaps.** If the answer you want isn't there yet, it's a content gap, not a
broken model — and the **`/resume`** route always renders
the complete, classic CV.

---

## Project phases

### Phase 1 — The chat portfolio ✅ *shipped*

The visitor-facing product: a portfolio you talk to instead of scroll.

- **Chat-as-navigation.** Five seed conversations (about · projects · experience ·
  education · research) replace the usual nav bar, hardcoded in
  `content/seed-chats.ts` so they're instant, free and versioned.
- **Grounded LLM answers.** Streaming responses via OpenRouter, with the system
  prompt built from `content/profile.ts`. The prompt forbids inventing facts;
  prompt-injection attempts get a playful deflection and are flagged.
- **A site that never breaks.** No API key, network down, provider outage — the
  local keyword-matching engine in `lib/fallback.ts` still answers, tagged
  *offline mode*. Model routing falls through a chain of free models before it
  ever gets there.
- **Boring mode.** `/resume` renders a printable, classic CV from the same data,
  for anyone who would rather not talk to a chatbot.
- **Zero required infrastructure.** No database needed to run the whole thing.

### Phase 2 — Owner tooling ✅ *shipped*

An admin layer so the site can be maintained and measured without redeploying.

- **Admin auth + inbox** (`/admin/login`, `/admin/inbox`) — contact-form
  submissions land somewhere real.
- **First-party analytics + dashboard** (`/admin/dashboard`, `/api/track`) — what
  visitors actually ask, self-hosted, no third-party tracker.
- **Mini-CMS with content overrides** (`/admin/content`) — edit profile content
  live instead of shipping a commit for every wording change.
- **Chat transparency** — surfacing which sources an answer was grounded in.
- **Publication links** — research output wired into the profile.

### Phase 3 — Next

- Finish compiling the knowledge base (see *Status* above) — the main blocker on
  answer quality
- Use the analytics from Phase 2 to find and close the biggest content gaps
- Optional niceties: theme toggle, ⌘K palette, 👍/👎 feedback on answers

---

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
  `suggestions.ts`). Zero personal facts inside components.
- **Grounded answers.** The system prompt forbids inventing facts; prompt injection
  gets a playful deflection and is flagged in the logs.

### Implementation notes

A few things differ from the original specs in [`docs/`](docs), intentionally:

- **LLM is OpenRouter**, not the Anthropic SDK (`lib/llm.ts`) — free models with a
  routing fallback chain. Env: `OPENROUTER_API_KEY` + `OPENROUTER_MODEL`.
- **Supabase is optional.** Without it, rate limiting is in-memory
  (`lib/rate-limit.ts`), logging is skipped, and the contact form returns 503 so the
  UI points to email instead.
- **Theme** is light by default, with a vertical code-rain effect behind the welcome
  screen.

---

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
[openrouter.ai/keys](https://openrouter.ai/keys)), `IP_HASH_SALT`, and
`NEXT_PUBLIC_SITE_URL`. That's it — no database required.

For the Phase 2 admin features, add `ADMIN_PASSWORD`, `ADMIN_SECRET`, and the two
Supabase vars, then run `supabase/migrations/0001_init.sql` against a real project.
See [docs/08-deployment.md](docs/08-deployment.md).

## Quality gates

```bash
npm run lint && npx tsc --noEmit && npm run build
```

Full specs live in [docs/](docs/) — requirements, architecture, database, API,
design system, content model, security, deployment, and the phased build plan.
