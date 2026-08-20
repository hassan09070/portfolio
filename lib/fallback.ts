import { profile, type SectionKey } from "@/content/profile";

// Local keyword-matching answer engine. Keeps the site alive with $0 and no
// network — used when the API errors, times out, budget is exhausted, or
// FALLBACK_ONLY=true.

const GREETING_RE =
  /^(hi|hii+|hello|hey|heyy+|yo|salam|salaam|assalam.*|good (morning|afternoon|evening)|howdy|hola)[!., ]*$/i;
const THANKS_RE = /^(thanks|thank you|thx|ty|shukriya|great|awesome|nice|cool|ok|okay)[!., ]*$/i;
const WHO_RE = /who (are|r) (you|u)|what are you\b/i;
const CONTACT_RE = /\b(contact|email|reach|hire|phone|call|get in touch)\b/i;

/** Trivial messages the route answers locally even when the API is healthy. */
export function isTrivial(question: string): boolean {
  const q = question.trim();
  return GREETING_RE.test(q) || THANKS_RE.test(q) || WHO_RE.test(q);
}

export function trivialAnswer(question: string): string {
  const q = question.trim();
  if (GREETING_RE.test(q)) {
    return `Hey there! 👋 I'm ${profile.firstName}'s AI twin. Ask me anything about his projects, research, experience, or skills — or pick a conversation from the sidebar.`;
  }
  if (WHO_RE.test(q)) {
    return `I'm ${profile.firstName}'s AI twin — a chat interface for his portfolio. ${profile.summary} Ask me anything about him!`;
  }
  return `You're welcome! Anything else you'd like to know about ${profile.firstName}? His résumé PDF is in the sidebar if you want the classic version.`;
}

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Keyword-match the question against profile sections; return best answer. */
export function fallbackAnswer(question: string): string {
  const q = normalize(question);

  if (isTrivial(question)) return trivialAnswer(question);

  if (CONTACT_RE.test(q)) {
    return `You can reach ${profile.firstName} at **${profile.email}**, on [LinkedIn](${profile.links.linkedin}), or via [GitHub](${profile.links.github}). His résumé PDF is in the sidebar footer.`;
  }

  const words = new Set(q.split(" "));
  let best: { key: SectionKey; score: number } | null = null;

  for (const key of Object.keys(profile.sections) as SectionKey[]) {
    const section = profile.sections[key];
    let score = 0;
    for (const kw of section.keywords) {
      if (kw.includes(" ") ? q.includes(kw) : words.has(kw)) score += 2;
      else if (q.includes(kw)) score += 1;
    }
    // fuzzy: section title words
    if (words.has(key)) score += 2;
    if (!best || score > best.score) best = { key, score };
  }

  if (best && best.score >= 1) {
    return profile.sections[best.key].fallbackText;
  }

  return `I'm in offline mode right now, but here's the short version: ${profile.summary}\n\nFor anything else, email ${profile.email} or check the sidebar chats — they work without me.`;
}
