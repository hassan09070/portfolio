import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Server-only client using the service-role key. The browser never talks to
// Supabase — never import this from a client component.

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null; // not configured (local dev) → callers degrade
  if (!client) {
    client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

export interface MessageLogRow {
  session_id: string;
  ip_hash: string;
  conversation: string;
  question: string;
  answer: string | null;
  used_fallback: boolean;
  model: string | null;
  latency_ms: number | null;
  flagged: boolean;
  prompt_tokens?: number | null;
  completion_tokens?: number | null;
}

/** Fire-and-forget insert; never throws, never blocks the response. */
export function logMessage(row: MessageLogRow): void {
  const supabase = getSupabase();
  if (!supabase) return;
  void supabase
    .from("message_logs")
    .insert(row)
    .then(({ error }) => {
      if (error) console.error("message_logs insert failed:", error.message);
    });
}
