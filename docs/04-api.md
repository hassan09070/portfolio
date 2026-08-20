# 04 — API & Server Logic

## 1. POST /api/chat

Runtime: Node. `export const maxDuration = 60;`

### Request
```ts
{
  conversationSlug: 'welcome'|'about'|'projects'|'experience'|'education'|'research',
  messages: ChatMessage[]   // full visible history incl. seed turns; last item is the new user msg
}
type ChatMessage = { role: 'user'|'assistant'; content: string }
```

### Pipeline (implement in this order)

```ts
export async function POST(req: Request) {
  // 1. Session + IP
  const sessionId = getSessionId(req);            // from cookie set by middleware
  const ipHash    = hashIp(getClientIp(req));     // x-forwarded-for first value

  // 2. Validate body
  //    - messages: array, 1..40 items, roles alternate sanely, last is 'user'
  //    - last message content: trim, 1..1000 chars, strip \u0000-\u001f
  //    - slug in allowlist
  //    → 400 on failure

  // 3. Local shortcuts (free, before rate limiting):
  //    /help, /joke, 'sudo hire me' → return canned streamed reply (content/easter-eggs)

  // 4. Rate limits (session → ip → global). On block → 429 JSON (see contract in 02-architecture)

  // 5. History trimming: keep system prompt + last 12 messages, and cap total chars
  //    of history at ~8,000 (drop oldest first, never drop the last user msg).

  // 6. Try Anthropic streaming; on ANY throw/timeout → fallback stream.
}
```

### Anthropic call (lib/anthropic.ts)

```ts
import Anthropic from '@anthropic-ai/sdk';
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function streamChat(system: string, messages: ChatMessage[]) {
  return client.messages.stream({
    model: process.env.ANTHROPIC_MODEL ?? 'claude-haiku-4-5',
    max_tokens: 700,
    temperature: 0.7,
    system,
    messages,
  });
}
```
Convert SDK stream → `ReadableStream` of SSE lines
(`data: {"type":"delta","text":…}\n\n`, final `{"type":"done","fallback":false}`).
Wrap the whole thing in try/catch **and** an outer `AbortSignal.timeout(25_000)`; on
failure switch to fallback mid-flight only if nothing has been sent yet, otherwise end
the stream gracefully with `{"type":"done"}`.

After the stream completes (finally block): insert into `message_logs`
(fire-and-forget, `void supabase.from('message_logs').insert(...)` with .catch → console).

## 2. Fallback engine (lib/fallback.ts)

Purpose: keep the site alive with $0 and no network.

```ts
export function fallbackAnswer(question: string): string
```

Algorithm:
1. Normalize question (lowercase, strip punctuation).
2. Score each section of `profile` against it:
   - Each section in content declares `keywords: string[]`
     (e.g. education → ['education','degree','university','study','gpa','school']).
   - Score = keyword hits + fuzzy includes of section title words.
3. Best score ≥ 1 → return that section's `fallbackText` (a pre-written 3–5 sentence
   answer defined in content, NOT generated).
4. Score 0 → generic: "I'm in offline mode right now, but here's the short version: …
   {profile.summary}. For anything else, email {profile.email} or check the sidebar
   chats."
5. Greetings/thanks matched first via tiny regex set → friendly canned replies.

Stream it word-by-word with ~20ms delays so the UX matches the real thing, and end with
`{"type":"done","fallback":true}`. The UI shows a subtle "offline mode" caption on
fallback messages.

Also export `isTrivial(question)` (greetings, 'who are you') — the route answers these
locally even when the API is healthy, saving tokens.

## 3. POST /api/contact

- Body: `{ name?: string; email?: string; message: string }` (message 1..2000 chars,
  email regex-checked if present).
- Rate limit: `contact:session:<id>`, 3 per day.
- Honeypot field `website` — if non-empty, return 200 but store nothing.
- Insert into `contact_messages`; return `{ ok: true }`.

## 4. middleware.ts

- If `pf_session` cookie missing → set `pf_session=<crypto.randomUUID()>`,
  `HttpOnly; SameSite=Lax; Secure; Max-Age=31536000`.
- Matcher: all routes except `_next/*`, static assets.

## 5. Client hook (components side)

`useChat(slug)` in `ChatWindow`:
- state: `messages`, `status: 'idle'|'streaming'|'limited'`, `error?`
- `send(text)`: optimistic append user msg → fetch POST /api/chat → read SSE via
  `ReadableStream` reader → append/patch assistant msg per delta → persist to
  localStorage on 'done'.
- 429 → append a system-styled assistant message with the friendly limit text +
  contact chips (do NOT retry automatically).
- Abort in-flight request if user sends again / unmounts.
