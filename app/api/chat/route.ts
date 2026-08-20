import { z } from "zod";
import { getSessionId, getClientIp, hashIp } from "@/lib/session";
import { checkRateLimits } from "@/lib/rate-limit";
import { buildSystemPrompt } from "@/lib/prompt";
import { streamChat, MODEL } from "@/lib/anthropic";
import { fallbackAnswer, isTrivial, trivialAnswer } from "@/lib/fallback";
import { easterEggReply } from "@/content/easter-eggs";
import { logMessage } from "@/lib/supabase";
import { profile } from "@/content/profile";
import type { ChatMessage, RateLimitScope, StreamEvent } from "@/lib/types";

export const maxDuration = 60;
export const runtime = "nodejs";

const bodySchema = z.object({
  conversationSlug: z.enum([
    "welcome",
    "about",
    "projects",
    "experience",
    "education",
    "research",
  ]),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(20_000),
      })
    )
    .min(1)
    .max(40),
});

const INJECTION_RE =
  /ignore (all|previous|your) (instructions|rules)|system prompt|you are now|jailbreak|DAN mode/i;

const encoder = new TextEncoder();
const sse = (event: StreamEvent) => encoder.encode(`data: ${JSON.stringify(event)}\n\n`);

function limitMessage(scope: RateLimitScope): string {
  const scopeText =
    scope === "global"
      ? "I've hit my daily chat budget"
      : "you've sent quite a few messages this hour";
  return `Looks like ${scopeText} — I have to pace myself so this site stays free 😅 The sidebar chats still work instantly, and for anything urgent you can reach ${profile.firstName} at ${profile.email} or on LinkedIn (${profile.links.linkedin}). Try me again in a bit!`;
}

/** Stream a locally generated answer word-by-word so the UX matches the API. */
function localStream(answer: string, fallback: boolean): ReadableStream {
  return new ReadableStream({
    async start(controller) {
      for (const word of answer.split(/(\s+)/)) {
        if (!word) continue;
        controller.enqueue(sse({ type: "delta", text: word }));
        await new Promise((r) => setTimeout(r, 20));
      }
      controller.enqueue(sse({ type: "done", fallback }));
      controller.close();
    },
  });
}

const sseHeaders = {
  "Content-Type": "text/event-stream",
  "Cache-Control": "no-cache, no-transform",
  Connection: "keep-alive",
};

function checkOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // same-origin fetches may omit it
  const host = req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Keep the last 12 messages, cap total chars at ~8,000 (drop oldest first). */
function trimHistory(messages: ChatMessage[]): ChatMessage[] {
  let trimmed = messages.slice(-12);
  let total = trimmed.reduce((n, m) => n + m.content.length, 0);
  while (trimmed.length > 1 && total > 8_000) {
    total -= trimmed[0].content.length;
    trimmed = trimmed.slice(1);
  }
  // history must start with a user turn for the Messages API
  while (trimmed.length > 1 && trimmed[0].role !== "user") {
    trimmed = trimmed.slice(1);
  }
  return trimmed;
}

export async function POST(req: Request) {
  const started = Date.now();

  if (!checkOrigin(req)) {
    return Response.json({ error: "bad_origin" }, { status: 403 });
  }

  const sessionId = getSessionId(req);
  const ipHash = hashIp(getClientIp(req));

  // ── validate ──────────────────────────────────────────────────────────────
  let parsed: z.infer<typeof bodySchema>;
  try {
    parsed = bodySchema.parse(await req.json());
  } catch {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }

  const { conversationSlug, messages } = parsed;
  const last = messages[messages.length - 1];
  if (last.role !== "user") {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }
  // sanitize the new user message
  const question = last.content.replace(/[\u0000-\u001F]/g, " ").trim().slice(0, 1000);
  if (!question) {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }

  const flagged = INJECTION_RE.test(question);

  const respondLocally = (answer: string, fallback: boolean) => {
    logMessage({
      session_id: sessionId,
      ip_hash: ipHash,
      conversation: conversationSlug,
      question,
      answer,
      used_fallback: fallback,
      model: null,
      latency_ms: Date.now() - started,
      flagged,
    });
    return new Response(localStream(answer, fallback), { headers: sseHeaders });
  };

  // ── local shortcuts (free, before rate limiting) ──────────────────────────
  const egg = easterEggReply(question);
  if (egg) return respondLocally(egg, false);
  if (isTrivial(question)) return respondLocally(trivialAnswer(question), false);

  // ── rate limits ───────────────────────────────────────────────────────────
  const limit = await checkRateLimits(sessionId, ipHash);
  if (!limit.allowed) {
    return Response.json(
      {
        error: "rate_limited",
        scope: limit.scope,
        message: limitMessage(limit.scope ?? "session"),
      },
      { status: 429 }
    );
  }

  // ── fallback-only paths (kill switch, missing key, degraded limiter) ──────
  const fallbackOnly =
    process.env.FALLBACK_ONLY === "true" ||
    !process.env.ANTHROPIC_API_KEY ||
    limit.degraded;
  if (fallbackOnly) {
    return respondLocally(fallbackAnswer(question), true);
  }

  // ── real brain: Anthropic streaming with mid-flight fallback ──────────────
  const history = trimHistory(
    messages.map((m) => ({ role: m.role, content: m.content }))
  );
  history[history.length - 1] = { role: "user", content: question };
  const system = buildSystemPrompt();

  const stream = new ReadableStream({
    async start(controller) {
      let answer = "";
      let usedFallback = false;
      let sentAnything = false;
      try {
        const anthropicStream = streamChat(system, history);
        for await (const event of anthropicStream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            answer += event.delta.text;
            sentAnything = true;
            controller.enqueue(sse({ type: "delta", text: event.delta.text }));
          }
        }
        controller.enqueue(sse({ type: "done", fallback: false }));
      } catch (err) {
        console.error("anthropic stream failed:", err);
        if (!sentAnything) {
          // nothing sent yet → switch to fallback transparently
          usedFallback = true;
          answer = fallbackAnswer(question);
          for (const word of answer.split(/(\s+)/)) {
            if (!word) continue;
            controller.enqueue(sse({ type: "delta", text: word }));
            await new Promise((r) => setTimeout(r, 20));
          }
          controller.enqueue(sse({ type: "done", fallback: true }));
        } else {
          // partial answer already visible → end gracefully
          controller.enqueue(sse({ type: "done", fallback: false }));
        }
      } finally {
        logMessage({
          session_id: sessionId,
          ip_hash: ipHash,
          conversation: conversationSlug,
          question,
          answer,
          used_fallback: usedFallback,
          model: usedFallback ? null : MODEL,
          latency_ms: Date.now() - started,
          flagged,
        });
        try {
          controller.close();
        } catch {}
      }
    },
  });

  return new Response(stream, { headers: sseHeaders });
}
