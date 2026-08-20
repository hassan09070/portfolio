import Anthropic from "@anthropic-ai/sdk";
import type { ChatMessage } from "@/lib/types";

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!client) {
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return client;
}

export const MODEL = process.env.ANTHROPIC_MODEL ?? "claude-haiku-4-5";

export function streamChat(system: string, messages: ChatMessage[]) {
  return getClient().messages.stream(
    {
      model: MODEL,
      max_tokens: 700,
      temperature: 0.7,
      system,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    },
    { signal: AbortSignal.timeout(25_000) }
  );
}
