-- ============ message logs (owner analytics) ============
create table public.message_logs (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  session_id    uuid not null,
  ip_hash       text not null,              -- sha256(ip + SALT), never raw IP
  conversation  text not null,              -- slug: welcome/about/projects/...
  question      text not null,
  answer        text,
  used_fallback boolean not null default false,
  model         text,
  latency_ms    integer,
  flagged       boolean not null default false  -- suspected injection/abuse
);
create index message_logs_created_at_idx on public.message_logs (created_at desc);
create index message_logs_session_idx    on public.message_logs (session_id);

-- ============ rate limiting ============
create table public.rate_limits (
  key          text primary key,            -- 'session:<uuid>' | 'ip:<hash>' | 'global:<yyyy-mm-dd>'
  count        integer not null default 0,
  window_start timestamptz not null default now()
);

-- Atomic check-and-increment. Returns true if the call is ALLOWED.
create or replace function public.check_rate_limit(
  p_key text, p_limit int, p_window_seconds int
) returns boolean
language plpgsql security definer as $$
declare allowed boolean;
begin
  insert into public.rate_limits as r (key, count, window_start)
  values (p_key, 1, now())
  on conflict (key) do update set
    count        = case when now() - r.window_start > make_interval(secs => p_window_seconds)
                        then 1 else r.count + 1 end,
    window_start = case when now() - r.window_start > make_interval(secs => p_window_seconds)
                        then now() else r.window_start end
  returning r.count <= p_limit into allowed;
  return allowed;
end $$;

-- ============ contact messages ============
create table public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name       text,
  email      text,
  message    text not null check (char_length(message) between 1 and 2000),
  session_id uuid,
  read       boolean not null default false
);

-- ============ lock everything down ============
alter table public.message_logs     enable row level security;
alter table public.rate_limits      enable row level security;
alter table public.contact_messages enable row level security;
-- No policies created on purpose: with RLS on and zero policies, anon/authenticated
-- roles can do NOTHING. The service-role key (server only) bypasses RLS.
