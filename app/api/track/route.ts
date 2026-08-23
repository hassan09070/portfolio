import { z } from "zod";
import { getSessionId, getClientIp, hashIp } from "@/lib/session";
import { checkTrackLimit } from "@/lib/rate-limit";
import { getSupabase } from "@/lib/supabase";

export const runtime = "nodejs";

const bodySchema = z.object({
  type: z.enum(["pageview", "duration"]),
  path: z
    .string()
    .max(200)
    .regex(/^\/[a-zA-Z0-9\-_/[\]]*$/),
  referrer: z.string().max(500).optional(),
  duration_ms: z.number().int().min(0).max(86_400_000).optional(),
});

/** Collapse per-chat ids so path cardinality stays bounded. */
function normalizePath(path: string): string {
  return path.replace(/^\/c\/[^/]+$/, "/c/[id]").replace(/^\/chat\/([^/]+)$/, "/chat/$1");
}

export async function POST(req: Request) {
  // always 204 — the beacon must never see errors (no probing oracle either)
  const done = () => new Response(null, { status: 204 });

  let parsed: z.infer<typeof bodySchema>;
  try {
    parsed = bodySchema.parse(await req.json());
  } catch {
    return done();
  }

  const supabase = getSupabase();
  if (!supabase) return done();

  const sessionId = getSessionId(req);
  const allowed = await checkTrackLimit(sessionId);
  if (!allowed) return done();

  const path = normalizePath(parsed.path);
  if (path.startsWith("/admin")) return done();

  void supabase
    .from("events")
    .insert({
      session_id: sessionId,
      ip_hash: hashIp(getClientIp(req)),
      type: parsed.type,
      path,
      referrer: parsed.referrer?.slice(0, 500) || null,
      duration_ms: parsed.type === "duration" ? (parsed.duration_ms ?? 0) : null,
    })
    .then(({ error }) => {
      if (error) console.error("event insert failed:", error.message);
    });

  return done();
}
