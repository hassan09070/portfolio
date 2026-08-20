# 05 — Design Spec

## 0. Brand position (read first)

The product is *"a chat app that happens to be a portfolio."* It borrows the **layout
grammar** of modern AI chat apps (left conversation sidebar, centered message column,
bottom composer) but must have its **own identity**:

- Do NOT use the word "Claude", Anthropic's logo/starburst, or their exact palette.
- Brand name: `Ask {FirstName}` (wordmark in the sidebar header) — e.g. "Ask Ali".
  Tagline under it: "{FirstName}'s AI twin".
- The assistant persona speaks in first person AS the owner's AI twin.

## 1. Design tokens (globals.css, CSS variables; Tailwind maps to these)

Light (default):
```css
:root {
  --bg:            #F6F5F1;  /* soft porcelain, not pure white */
  --bg-elevated:   #FFFFFF;  /* cards, composer */
  --bg-sidebar:    #EDEBE4;
  --ink:           #1F2323;  /* primary text, near-black with green undertone */
  --ink-muted:     #6B7069;
  --accent:        #0F6B5C;  /* deep viridian — buttons, active states, links */
  --accent-soft:   #DCEeE7;  /* chip bg, user-bubble bg */
  --amber:         #C67F2B;  /* small highlights: streaming cursor, "offline" tag */
  --border:        #DcD9D0;
  --radius-lg: 16px; --radius-md: 10px; --radius-full: 999px;
}
.dark {
  --bg: #141716; --bg-elevated: #1C201E; --bg-sidebar: #10201C;
  --ink: #E9EAE6; --ink-muted: #9AA09B;
  --accent: #4FB39A; --accent-soft: #1E332E; --amber: #E0A458; --border: #2A2F2C;
}
```
(Owner may re-skin by editing these six colors only — components must never hardcode hex.)

Typography (next/font, self-hosted):
- **Display:** Fraunces (600/700) — wordmark, empty-state greeting, /resume headings.
- **Body/UI:** Inter (400/500/600) — messages, sidebar, buttons. 15px base, 1.6 line-height in messages.
- **Mono:** JetBrains Mono — code blocks in answers, the `/command` chips.

Motion: 150–200ms ease-out for hover/drawer; message entrance = 8px fade-up; streaming
cursor = 1.1s pulsing block in `--amber`. Respect `prefers-reduced-motion` (disable
entrance + pulse).

**Signature element (the one memorable thing):** the greeting. On first load the main
pane is empty except a large Fraunces headline that types itself once:
"Hi — I'm {FirstName}'s AI." followed by a sub-line and the suggestion chips rising in.
Keep everything else quiet and disciplined.

## 2. Layout

Desktop (≥768px):
```
┌────────────┬──────────────────────────────────────────┐
│ SIDEBAR    │  (scrollable message column, max-w 46rem │
│ 280px      │   centered, generous whitespace)         │
│            │                                          │
│ ● Ask Ali  │   [assistant message]                    │
│ [ + New ]  │        [user message, right, soft bg]    │
│            │   [assistant message …streaming▊]        │
│ CHATS      │                                          │
│ 👋 About   │   [chip] [chip] [chip]                   │
│ 🛠 Projects│                                          │
│ 💼 Experie…│ ┌──────────────────────────────────────┐ │
│ 🎓 Educati…│ │ Ask me anything about Ali…       ➤  │ │
│ 🔬 Research│ └──────────────────────────────────────┘ │
│ ─────────  │   footer microcopy: "AI answers may be   │
│ GitHub …   │   imperfect · resume PDF"                │
└────────────┴──────────────────────────────────────────┘
```
Mobile (<768px): sidebar becomes an overlay drawer (hamburger top-left); header bar
shows current chat title; composer sticky bottom with safe-area padding; chips scroll
horizontally.

## 3. Component specs

**Sidebar** — sections: brand block; "New chat" (full-width, `--accent` outline style);
"CONVERSATIONS" label (11px, tracking-wide, `--ink-muted`); SidebarItems (emoji + title,
active = `--bg-elevated` pill + left 3px `--accent` bar); footer: icon links (GitHub,
LinkedIn, Mail), "Résumé (PDF)" link, "Prefer a classic page? → /resume", ThemeToggle.

**Message** — assistant: no bubble, avatar (24px rounded `avatar.png`) + name "Ali's AI"
+ markdown body (links in `--accent`, code in mono on `--bg-sidebar`, lists supported —
use `react-markdown` + `remark-gfm`, sanitize, no raw HTML). user: right-aligned bubble,
`--accent-soft` bg, `--radius-lg` with 4px bottom-right corner. Meta row on hover: copy
button; on fallback messages a small `--amber` tag "offline mode".

**Composer** — elevated card, textarea autogrows 1→6 rows, send button (paper-plane,
`--accent`, disabled when empty/streaming → shows stop square to abort). Enter sends,
Shift+Enter newline. 1,000-char counter appears at ≥800.

**SuggestionChips** — pill buttons, `--accent-soft` bg, `--accent` text, wrap on
desktop / h-scroll on mobile. Defined per conversation in `content/suggestions.ts`.

**TypingIndicator** — three bouncing dots shown between send and first token.

**Rate-limit / error message** — rendered as a normal assistant message with a calm
tone and contact chips. Never a toast, never a red banner.

## 4. States checklist (build all)

- Empty (welcome) / seed-loaded / streaming / done
- Fallback answer (amber tag)
- Rate limited (session / ip / global variants share one friendly template)
- Offline (navigator.onLine false → composer placeholder "You're offline — the seed
  chats still work")
- /resume: print stylesheet (no sidebar, black on white, A4-safe)

## 5. Accessibility floor

Keyboard: chips and sidebar fully tabbable, visible focus ring (2px `--accent` offset).
`aria-live="polite"` on the message list for streaming text. Color contrast ≥ 4.5:1
(the tokens above pass). All icon buttons have `aria-label`. Drawer traps focus and
closes on Esc.
