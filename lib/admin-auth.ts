// Stateless admin session tokens: "<expiryMs>.<base64url hmac>".
// Uses Web Crypto so it works in BOTH edge middleware and Node routes.

const COOKIE_NAME = "pf_admin";
const SESSION_MS = 7 * 24 * 3600 * 1000;

function b64url(bytes: ArrayBuffer): string {
  let s = "";
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function hmac(payload: string): Promise<string> {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) throw new Error("ADMIN_SECRET not set");
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return b64url(
    await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload))
  );
}

export const ADMIN_COOKIE = COOKIE_NAME;

export async function createAdminToken(): Promise<{
  token: string;
  maxAge: number;
}> {
  const expires = Date.now() + SESSION_MS;
  return {
    token: `${expires}.${await hmac(String(expires))}`,
    maxAge: SESSION_MS / 1000,
  };
}

export async function verifyAdminToken(
  token: string | undefined
): Promise<boolean> {
  if (!token || !process.env.ADMIN_SECRET) return false;
  const dot = token.indexOf(".");
  if (dot < 1) return false;
  const expiry = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!/^\d+$/.test(expiry) || Number(expiry) < Date.now()) return false;
  const expected = await hmac(expiry);
  // constant-time compare
  if (sig.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < sig.length; i++) {
    diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

/** Constant-time password check against ADMIN_PASSWORD. */
export function checkPassword(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const a = new TextEncoder().encode(input);
  const b = new TextEncoder().encode(expected);
  let diff = a.length ^ b.length;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    diff |= (a[i % a.length] ?? 0) ^ (b[i % b.length] ?? 0);
  }
  return diff === 0;
}
