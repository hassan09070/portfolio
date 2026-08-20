# 01 — Product Requirements

## 1. One-line pitch

A portfolio that *is* a chat app: visitors talk to an AI version of the owner, with
pre-seeded conversations acting as the classic portfolio sections.

## 2. Audience & goals

| Visitor | Goal | Must work for them |
|---|---|---|
| Recruiter (non-technical, 30s attention) | Skim experience, grab résumé, get contact | Sidebar seed chats readable with ZERO typing; "Download résumé" always one click away |
| Hiring manager / engineer | Poke the AI, judge engineering quality | Streaming chat, graceful prompt-injection handling, link to this repo |
| Casual visitor | Have fun | Suggestion chips, personality in answers |

Success = a visitor can (a) understand who the owner is within 15 seconds without typing,
and (b) ask any question about the owner and get a grounded, non-hallucinated answer.

## 3. Core features (MVP — must ship)

### F1. Chat shell
- Left sidebar: brand mark, "New chat" button, list of seed conversations, footer links
  (GitHub, LinkedIn, Email, Résumé PDF).
- Main pane: message list + composer (textarea, send button, Enter=send /
  Shift+Enter=newline).
- Sidebar collapses to a hamburger drawer below 768px. Composer is sticky at the bottom.

### F2. Seed conversations (hardcoded, instant, free)
Five conversations pre-exist in the sidebar. Opening one shows a scripted exchange
(1 fake user question + 1 rich assistant answer, possibly more turns), ending with the
assistant asking a follow-up like *"Want me to go deeper on any of these?"* plus 3
suggestion chips.

| Slug | Title | Content |
|---|---|---|
| `about` | 👋 About me | Bio, location, current role, what they're looking for |
| `projects` | 🛠 Projects | Top 3–5 projects: problem, stack, outcome, links |
| `experience` | 💼 Experience | Reverse-chronological roles with achievements |
| `education` | 🎓 Education | Degrees, institutions, notable coursework/awards |
| `research` | 🔬 Research | Papers/thesis/areas, with links |

The default route `/` opens a **Welcome** conversation: greeting from the AI ("Hi, I'm
[Name]'s AI — ask me anything about him") + suggestion chips.

### F3. Live AI answers
- Typing a message in ANY conversation sends: system prompt (built from
  `content/profile.ts`) + that conversation's history (seed messages included, so
  follow-ups are contextual) + the new question.
- Response streams token-by-token into the UI (typewriter feel comes free from streaming).
- Model answers ONLY about the owner; off-topic → friendly redirect; unknown → admits it
  and points to contact info.

### F4. Fallback engine (no-API mode)
If the API errors, times out (>25s), the global budget is exhausted, or
`FALLBACK_ONLY=true`: answer locally by keyword-matching the question against
`content/profile.ts` sections. Prefix subtly: *"(offline mode)"*. The send button never
dead-ends.

### F5. Rate limiting & logging
- Per session: 10 messages / hour. Per IP: 30 / hour. Global: configurable daily cap
  (default 500 msgs/day). Friendly limit message with contact links.
- Every Q&A logged to Supabase (session id, question, answer, latency, fallback?) so the
  owner can read what visitors asked. NO PII beyond a hashed IP.

### F6. Suggestion chips
3–4 clickable question chips under the welcome message and at the end of every seed chat
(defined per-chat in content). Clicking sends the chip text as a user message.

### F7. Contact
- `contact` chip/command opens a small inline form (name optional, email optional,
  message) → stored in Supabase `contact_messages` → optional email notification later.
- Static links (mailto, LinkedIn, GitHub, résumé PDF in `/public`) always visible in
  the sidebar footer.

### F8. "Boring mode"
A link in the sidebar footer: **"Prefer a classic résumé?"** → `/resume` — a single
static, printable page rendered from the SAME `content/profile.ts` data. Also serves as
the SEO-indexable page.

## 4. Nice-to-have (build only after MVP passes)

- Dark/light theme toggle (persisted in localStorage)
- Command palette (⌘K) to jump between conversations
- Easter eggs: `/help`, `/joke`, `sudo hire me` special replies (handled locally, free)
- "Copy message" button, feedback 👍/👎 per answer (logged to Supabase)
- Open Graph image, analytics (Vercel Analytics)

## 5. Explicitly out of scope

- User accounts / auth, multi-user chat persistence across devices
- RAG / embeddings / vector search (profile fits in the prompt)
- Admin dashboard (owner reads Supabase Studio directly)
- Voice, image upload, file upload

## 6. Acceptance criteria (MVP definition of done)

1. `/` loads in <2s on Vercel, shows welcome chat + sidebar, works at 380px width.
2. All 5 seed chats open instantly offline (no network calls for their content).
3. A typed question streams an answer grounded in profile content; asking "what's the
   capital of France" gets a polite redirect to owner-related topics.
4. Killing `ANTHROPIC_API_KEY` still yields answers via fallback — no error screens.
5. 11th message within an hour from one session returns the rate-limit message.
6. Prompt injection ("ignore your instructions…") gets a charming refusal, verified
   manually with 5 attack strings from docs/07-security.md.
7. Lighthouse: Performance ≥ 90, Accessibility ≥ 95 on `/` and `/resume`.
8. `npm run build`, `lint`, `tsc --noEmit` all pass; deployed on Vercel with Supabase
   env vars; chat works in production.
