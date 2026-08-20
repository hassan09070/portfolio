import { profile } from "@/content/profile";

const jokes = [
  "Why do programmers prefer dark mode? Because light attracts bugs. 🐛",
  "There are only two hard things in computer science: cache invalidation, naming things, and off-by-one errors.",
  "A SQL query walks into a bar, goes up to two tables and asks: “Can I JOIN you?”",
  "Why did the transformer model go to therapy? Too many attention issues.",
  "I'd tell you a UDP joke, but you might not get it.",
];

// Deterministic-ish pick that doesn't need Math.random at module scope per call site
function pickJoke(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return jokes[Math.abs(h) % jokes.length];
}

/**
 * Returns a canned reply for local commands / easter eggs, or null.
 * All handled locally — zero API cost.
 */
export function easterEggReply(raw: string): string | null {
  const q = raw.trim().toLowerCase();

  if (q === "/help") {
    return `Here's what I can do:

- **Ask me anything** about ${profile.firstName} — projects, research, experience, education, skills
- Use the **sidebar chats** for a guided tour
- \`/joke\` — a programmer joke on the house
- \`sudo hire me\` — try it 😄
- Say **contact** to reach ${profile.firstName} directly

The résumé PDF is always in the sidebar footer.`;
  }

  if (q === "/joke") {
    return pickJoke(raw + String(raw.length * 7919));
  }

  if (/^sudo\s+hire\s+me!?$/.test(q)) {
    return `**Permission granted** ✅

Excellent judgment. Here's everything you need:

- 📄 [Résumé (PDF)](${profile.links.resumePdf})
- 📧 ${profile.email}
- 💼 [LinkedIn](${profile.links.linkedin})

${profile.firstName} is looking for: ${profile.lookingFor}`;
  }

  return null;
}
