import { unstable_cache } from "next/cache";

// Model id → context window, from OpenRouter's public model list (no auth).
// Cached for 24h; returns undefined on any failure so the chat details row
// simply omits the context window.

const getContextWindows = unstable_cache(
  async (): Promise<Record<string, number>> => {
    const res = await fetch("https://openrouter.ai/api/v1/models", {
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`models http ${res.status}`);
    const json = await res.json();
    const map: Record<string, number> = {};
    for (const m of json.data ?? []) {
      if (m.id && typeof m.context_length === "number") {
        map[m.id] = m.context_length;
      }
    }
    return map;
  },
  ["openrouter-context-windows"],
  { revalidate: 86_400 }
);

export async function contextWindowFor(
  model: string
): Promise<number | undefined> {
  try {
    const map = await getContextWindows();
    // usage chunks may report the model without the :free suffix
    return map[model] ?? map[`${model}:free`] ?? map[model.replace(/:free$/, "")];
  } catch {
    return undefined;
  }
}
