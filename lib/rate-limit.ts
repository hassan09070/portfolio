import { getSupabase } from "@/lib/supabase";
import type { RateLimitScope } from "@/lib/types";

export interface RateLimitResult {
  allowed: boolean;
  /** true when Supabase is configured but failing — fail open, force fallback */
  degraded: boolean;
  scope?: RateLimitScope;
}

function envInt(name: string, fallback: number): number {
  const v = parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(v) && v > 0 ? v : fallback;
}

// ── in-memory limiter (no database needed) ───────────────────────────────────
// Per serverless instance, so limits are approximate on Vercel — good enough
// for a free-tier LLM. Swap in Supabase (env vars) for exact global limits.
const memory = new Map<string, { count: number; windowStart: number }>();

function memoryCheck(key: string, limit: number, windowSeconds: number): boolean {
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || now - entry.windowStart > windowSeconds * 1000) {
    memory.set(key, { count: 1, windowStart: now });
    return true;
  }
  entry.count += 1;
  // opportunistic cleanup so the map can't grow unbounded
  if (memory.size > 10_000) {
    for (const [k, v] of memory) {
      if (now - v.windowStart > 86_400_000) memory.delete(k);
    }
  }
  return entry.count <= limit;
}

// ── Supabase-backed limiter (optional, exact) ────────────────────────────────
async function check(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<boolean | null> {
  const supabase = getSupabase();
  if (!supabase) return memoryCheck(key, limit, windowSeconds);
  const { data, error } = await supabase.rpc("check_rate_limit", {
    p_key: key,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
  if (error) {
    console.error("rate limit rpc failed:", error.message);
    return null;
  }
  return data === true;
}

/**
 * Session → IP → global, short-circuiting on first block. Without Supabase the
 * in-memory limiter applies. If Supabase is configured but down: fail open,
 * flagged degraded so the caller uses the free fallback engine.
 */
export async function checkRateLimits(
  sessionId: string,
  ipHash: string
): Promise<RateLimitResult> {
  const today = new Date().toISOString().slice(0, 10);
  const checks: Array<{ key: string; limit: number; window: number; scope: RateLimitScope }> = [
    { key: `session:${sessionId}`, limit: envInt("RATE_LIMIT_SESSION", 10), window: 3600, scope: "session" },
    { key: `ip:${ipHash}`, limit: envInt("RATE_LIMIT_IP", 30), window: 3600, scope: "ip" },
    { key: `global:${today}`, limit: envInt("RATE_LIMIT_GLOBAL_DAILY", 500), window: 86400, scope: "global" },
  ];

  for (const c of checks) {
    const allowed = await check(c.key, c.limit, c.window);
    if (allowed === null) return { allowed: true, degraded: true };
    if (!allowed) return { allowed: false, degraded: false, scope: c.scope };
  }
  return { allowed: true, degraded: false };
}

/** Contact form: 3 per session per day. */
export async function checkContactLimit(sessionId: string): Promise<boolean> {
  const allowed = await check(`contact:session:${sessionId}`, 3, 86400);
  return allowed !== false; // fail open — the honeypot + length caps still apply
}

/** Admin login: 5 attempts per hour per IP. Fails CLOSED (deny on error). */
export async function checkLoginLimit(ipHash: string): Promise<boolean> {
  const allowed = await check(`admin-login:${ipHash}`, 5, 3600);
  return allowed === true;
}

/** Analytics beacon: ~120 events per session per hour. Fails open. */
export async function checkTrackLimit(sessionId: string): Promise<boolean> {
  const allowed = await check(`track:${sessionId}`, 120, 3600);
  return allowed !== false;
}
