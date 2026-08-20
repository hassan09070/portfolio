import { createHash } from "crypto";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Read the anonymous session id set by middleware; falls back to a fresh one. */
export function getSessionId(req: Request): string {
  const cookie = req.headers.get("cookie") ?? "";
  const match = cookie.match(/(?:^|;\s*)pf_session=([^;]+)/);
  const value = match?.[1];
  if (value && UUID_RE.test(value)) return value;
  return crypto.randomUUID();
}

/** First hop of x-forwarded-for (Vercel sets it), else a placeholder. */
export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

/** sha256(ip + salt) — raw IPs are never stored. */
export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT ?? "dev-salt";
  return createHash("sha256").update(ip + salt).digest("hex");
}
