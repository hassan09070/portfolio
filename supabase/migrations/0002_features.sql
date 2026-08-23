-- v2: analytics events, CMS content overrides, chat token accounting.
-- Run AFTER 0001_init.sql.

-- ============ analytics events ============
create table public.events (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  session_id  uuid not null,
  ip_hash     text not null,               -- sha256(ip + SALT), never raw IP
  type        text not null,               -- 'pageview' | 'duration'
  path        text not null,               -- normalized ('/c/[id]', not '/c/abc')
  referrer    text,
  duration_ms integer,                     -- 'duration' events only
  meta        jsonb
);
create index events_created_at_idx on public.events (created_at desc);
create index events_type_idx       on public.events (type, created_at desc);

-- ============ CMS content overrides ============
create table public.content_overrides (
  section    text primary key,             -- 'top'|'about'|'projects'|'experience'|...
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

-- ============ chat token accounting ============
alter table public.message_logs
  add column prompt_tokens     integer,
  add column completion_tokens integer;

-- ============ lock down (RLS on, zero policies — service role only) ============
alter table public.events            enable row level security;
alter table public.content_overrides enable row level security;
