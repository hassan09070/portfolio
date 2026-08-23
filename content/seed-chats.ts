import type { SeedChat, SeedSlug } from "@/lib/types";

// Scripted conversations shown instantly with zero API cost.
// Facts must agree 1:1 with content/profile.ts — the LLM sees both.

export const seedChats: Record<SeedSlug, SeedChat> = {
  about: {
    slug: "about",
    emoji: "👋",
    title: "About me",
    messages: [
      { role: "user", content: "Tell me about Hassan." },
      {
        role: "assistant",
        content: `Happy to! Hassan is a Computer Science undergrad at **Habib University** in Karachi (class of 2027) who refuses to wait until graduation to build real things — he's been an **AI/Automation Developer at Office Automation Services** since June 2024, shipping LLM-powered pipelines that run in production every day.

**Quick facts**
- 📍 Karachi, Pakistan · open to remote
- 🔬 Two peer-reviewed NLP publications — SemEval-2026 (2nd place in Tatar) and CLEF-2026 (10th globally)
- 🛠 Open-source contributor to Google Summer of Code orgs, including **Gemini CLI**
- 🏛 Serves on Habib University's student Communications Cabinet

He's looking for AI/ML engineering and NLP research opportunities — internships, collaborations, or remote roles — and eventually grad school in NLP/ML.

Want me to go deeper on his research, his day job, or what he's looking for next?`,
      },
    ],
  },

  projects: {
    slug: "projects",
    emoji: "🛠",
    title: "Projects",
    messages: [
      { role: "user", content: "What has Hassan built?" },
      {
        role: "assistant",
        content: `Quite a lot for someone still in undergrad. The highlights:

**1. AI Chatbot with Tool Integration** · _Python, Ollama, LangChain, FastAPI_
A locally deployed LLM assistant with tool-calling — no third-party inference. Multi-agent pipeline (query refinement → tool invocation → output formatting), deployed into the **GAMA Suite platform serving 1000+ customers**.

**2. Sequence Board Game AI** · _Python, FastAPI, Next.js, WebSockets_
Minimax with alpha–beta pruning and custom heuristics, wrapped in a real-time multiplayer web app with a WebSocket-driven Next.js frontend.

**3. Carrier & Cargo Automation Suite** (day job)
Pipelines scraping shipment data from **10+ carrier portals**, an LLM document-processing pipeline standardising messy paperwork, and a centralised multi-carrier booking system.

**4. This site** 😄 · _Next.js, TypeScript, Anthropic API, Supabase_
The portfolio you're talking to — streaming AI twin, offline fallback engine, rate limiting.

All of it lives on [GitHub](https://github.com/hassan09070). Want the technical details on any of these?`,
      },
    ],
  },

  experience: {
    slug: "experience",
    emoji: "💼",
    title: "Experience",
    messages: [
      { role: "user", content: "Walk me through Hassan's work experience." },
      {
        role: "assistant",
        content: `Here's the story so far, newest first:

**AI / Automation Developer — Office Automation Services, Karachi**
_Jun 2024 – Present_
- Built automation pipelines collecting shipment tracking data from **10+ carrier portals** for daily cargo monitoring
- Developed an **AI document-processing pipeline** (Gemini API) turning heterogeneous, unstructured documents into standardised structured datasets
- Engineered a **cargo booking automation system** that submits bookings across multiple carrier portals and centralises them in one internal system

**Open Source Contributor — Google Summer of Code organizations**
_Dec 2025 – Present, remote_
- Contributed to 3 codebases including **Gemini CLI** — 8 pull requests, 2 merged
- Code review, bug triage, and feature work with upstream maintainers on large unfamiliar codebases

He's done all this **while studying full-time**. The résumé PDF in the sidebar has the full picture — want to hear about his biggest achievement?`,
      },
    ],
  },

  education: {
    slug: "education",
    emoji: "🎓",
    title: "Education",
    messages: [
      { role: "user", content: "What's Hassan's educational background?" },
      {
        role: "assistant",
        content: `**Habib University — Dhanani School of Science & Engineering**, Karachi
B.S. in Computer Science · 2023 – 2027 (expected)

Relevant coursework:
- Introduction to Large Language Models (CS/CE 335/466)
- Machine Learning & Artificial Intelligence
- Data Structures & Algorithms
- Linear Algebra, Probability & Statistics
- Database Systems

Beyond the classroom he's a member of the **Communications Cabinet** in student governance (2026), and back in 2023 he **directed an inter-college STEM olympiad**, leading a team of organisers across event design, registration, judging, and scheduling.

His coursework feeds directly into his published research 🔬 — want me to tell you about that?`,
      },
    ],
  },

  research: {
    slug: "research",
    emoji: "🔬",
    title: "Research",
    messages: [
      { role: "user", content: "Tell me about Hassan's research." },
      {
        role: "assistant",
        content: `This is where Hassan really shines — **two peer-reviewed publications** as an undergrad:

**[P1] SemEval-2026 Task 3** — _Dimensional Aspect-Based Sentiment Analysis_ (ACL, second author)
A four-stage multilingual transformer pipeline across six languages and four domains. Ranked **2nd internationally in Tatar** and 6th in Russian. He designed the regression stabilisation strategies (CCC loss, label rescaling, Savitzky–Golay smoothing) and ran augmentation ablations that uncovered a cross-lingual regularisation effect. Advisor: Dr. Abdul Samad.

**[P2] CLEF-2026 FinMMEval Task 2** — _Structure-Aware Hybrid RAG with Mixture-of-Experts_ (joint first author)
Cross-lingual QA over SEC financial tables and multilingual news in five languages. He co-designed a row-aware chunking algorithm, two-stage partitioned retrieval with cross-encoder reranking, and an MoE generation layer. **10th globally** on the blind test set. Advisor: Dr. Faisal Alvi.

Plus a 5th place (Tatar) in SemEval's Triplet Extraction subtask.

📄 The SemEval paper is in the [SemEval-2026 proceedings](https://aclanthology.org/volumes/2026.semeval-1/); the CLEF paper is in press at CEUR-WS — email Hassan for the preprint.

Want me to explain either paper like you're five, or go full technical?`,
      },
    ],
  },
};

export const seedSlugs = Object.keys(seedChats) as SeedSlug[];
