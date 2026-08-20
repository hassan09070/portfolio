import { getSupabase } from "@/lib/supabase";
import type { RateLimitScope } from "@/lib/types";

export interface RateLimitResult {
  allowed: boolean;
  /** true when Supabase itself failed — fail open but force fallback mode */
  degraded: boolean;
  scope?: RateLimitScope;
}

function envInt(name: string, fallback: number): number {
  const v = parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(v) && v > 0 ? v : fallback;
}

async function check(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<boolean | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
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
 * Session → IP → global, short-circuiting on first block.
 * If Supabase is down/unconfigured: fail open, but flag degraded so the
 * caller uses the free fallback engine (no API spend without limits).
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
