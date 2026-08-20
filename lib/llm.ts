import type { ChatMessage } from "@/lib/types";

// OpenRouter (OpenAI-compatible) streaming client. Free models work with just
// an OPENROUTER_API_KEY — pick any model tagged ":free" on openrouter.ai/models.

export const MODEL =
  process.env.OPENROUTER_MODEL ?? "nvidia/nemotron-3-nano-30b-a3b:free";

// Free models are often rate-limited upstream; OpenRouter tries these in
// order until one answers (model routing). Keep them all ":free".
const FALLBACK_MODELS = [
  "google/gemma-4-26b-a4b-it:free",
  "z-ai/glm-5.2:free",
];

const API_URL = "https://openrouter.ai/api/v1/chat/completions";

/**
 * Streams assistant text chunks. Throws on HTTP errors or the 25s timeout —
 * the caller catches and switches to the local fallback engine.
 */
export async function* streamChat(
  system: string,
  messages: ChatMessage[]
): AsyncGenerator<string> {
  const res = await fetch(API_URL, {
    method: "POST",
    signal: AbortSignal.timeout(25_000),
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer":
        process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
      "X-Title": "Ask Hassan portfolio",
    },
    body: JSON.stringify({
      models: [MODEL, ...FALLBACK_MODELS.filter((m) => m !== MODEL)],
      max_tokens: 700,
      temperature: 0.7,
      stream: true,
      messages: [
        { role: "system", content: system },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
  });

  if (!res.ok || !res.body) {
    throw new Error(`openrouter http ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const data = line.replace(/^data:\s*/, "").trim();
      if (!data || data === "[DONE]") continue;
      try {
        const json = JSON.parse(data);
        const text: string | undefined = json.choices?.[0]?.delta?.content;
        if (text) yield text;
        // mid-stream provider errors arrive as normal JSON events
        if (json.error) throw new Error(json.error.message ?? "provider error");
      } catch (e) {
        if (e instanceof SyntaxError) continue; // partial keep-alive line
        throw e;
      }
    }
  }
}
