# 08 — Deployment (Supabase + Vercel)

## 1. Environment variables

`.env.example`:
```bash
# --- Anthropic (server only) ---
ANTHROPIC_API_KEY=sk-ant-xxx
ANTHROPIC_MODEL=claude-haiku-4-5      # check https://docs.claude.com for current models

# --- Supabase (server only) ---
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=xxxx

# --- Behavior ---
FALLBACK_ONLY=false                   # true = never call the API (free mode)
RATE_LIMIT_SESSION=10
RATE_LIMIT_IP=30
RATE_LIMIT_GLOBAL_DAILY=500
IP_HASH_SALT=change-me-32-random-chars

# --- Site ---
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

## 2. Supabase setup (one time, owner)

1. Create project at supabase.com (free tier is fine) → note URL + service-role key
   (Settings → API).
2. Run `supabase/migrations/0001_init.sql` in the SQL Editor (or
   `supabase db push` if using the CLI).
3. Confirm RLS shows **enabled, 0 policies** on all three tables.

## 3. Vercel setup (one time, owner)

1. Push repo to GitHub → vercel.com → Import project (framework auto-detected).
2. Add all env vars above for Production + Preview. **Do not** add any
   `NEXT_PUBLIC_` Supabase/Anthropic vars.
3. Deploy. Function settings: `/api/chat` needs `maxDuration = 60` (already exported in
   the route file; Hobby plan allows this for streaming functions — verify in Vercel
   docs if the plan changed).
4. Add custom domain; Vercel handles TLS.
5. Anthropic console: create a key **scoped to this project only** and set a monthly
   spend limit.

## 4. CI expectations

Vercel's build runs `next build`. Additionally add a GitHub Action (or Vercel install
command chain) that runs: `npm run lint && npx tsc --noEmit && npm run build` and the
secret-leak grep from docs/07. PRs must be green before merge.

## 5. Production checklist (run before sharing the link)

- [ ] All 5 seed chats + welcome render with real owner content (no TODO(owner) left — `grep -r "TODO(owner)"` returns nothing)
- [ ] `public/resume.pdf` and `avatar.png` replaced with real files
- [ ] Live question streams an answer on the production URL
- [ ] Temporarily set `FALLBACK_ONLY=true` in a preview env → chat still answers
- [ ] Rate limit fires on the 11th message (test in incognito)
- [ ] The 5 injection strings from docs/07 behave as specified
- [ ] Mobile pass on a real phone: drawer, sticky composer, chips scroll
- [ ] `/resume` prints cleanly (Cmd+P) and is indexed (`robots.txt` allows it; chat routes `noindex`)
- [ ] Lighthouse ≥ 90 perf / 95 a11y
- [ ] OG image + title/description metadata verified with a link-preview checker
- [ ] Anthropic spend limit set; Supabase logs receiving rows

## 6. Post-launch

- Watch `message_logs` for the first week — real visitor questions tell you what to add
  to `profile.faq`.
- Write a README + blog post about the architecture; link the repo in the sidebar
  footer ("Built with Next.js + the Anthropic API — source here"). The portfolio itself
  is the best project on the portfolio.
