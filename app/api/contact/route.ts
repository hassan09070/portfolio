import { z } from "zod";
import { getSessionId } from "@/lib/session";
import { checkContactLimit } from "@/lib/rate-limit";
import { getSupabase } from "@/lib/supabase";

export const runtime = "nodejs";

const bodySchema = z.object({
  name: z.string().max(200).optional(),
  email: z.string().max(320).optional(),
  message: z.string().min(1).max(2000),
  website: z.string().optional(), // honeypot
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function checkOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const host = req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!checkOrigin(req)) {
    return Response.json({ error: "bad_origin" }, { status: 403 });
  }

  let parsed: z.infer<typeof bodySchema>;
  try {
    parsed = bodySchema.parse(await req.json());
  } catch {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }

  // honeypot: bots fill it → pretend success, store nothing
  if (parsed.website) {
    return Response.json({ ok: true });
  }

  if (parsed.email && !EMAIL_RE.test(parsed.email)) {
    return Response.json({ error: "invalid_email" }, { status: 400 });
  }

  const sessionId = getSessionId(req);
  const allowed = await checkContactLimit(sessionId);
  if (!allowed) {
    return Response.json({ error: "rate_limited" }, { status: 429 });
  }

  const supabase = getSupabase();
  if (!supabase) {
    // no database configured — tell the client so the form points to email
    return Response.json({ error: "not_configured" }, { status: 503 });
  }
  const { error } = await supabase.from("contact_messages").insert({
    name: parsed.name || null,
    email: parsed.email || null,
    message: parsed.message.trim(),
    session_id: sessionId,
  });
  if (error) {
    console.error("contact insert failed:", error.message);
    return Response.json({ error: "storage_failed" }, { status: 500 });
  }

  return Response.json({ ok: true });
}
