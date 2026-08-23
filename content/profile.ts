// ─────────────────────────────────────────────────────────────────────────────
// The ONLY knowledge source for the AI twin, the fallback engine, and /resume.
// Everything here is public résumé information — safe to leak in full.
// ─────────────────────────────────────────────────────────────────────────────

export const profile = {
  name: "M. Hassan Shahzad",
  firstName: "Hassan",
  title: "AI / Automation Developer · CS undergrad & NLP researcher",
  location: "Karachi, Pakistan",
  email: "ms09070@st.habib.edu.pk",
  phone: "(+92) 331-0383344",
  links: {
    github: "https://github.com/hassan09070",
    linkedin: "https://linkedin.com/in/hassanshahzad-hu27",
    resumePdf: "/resume.pdf",
  },
  summary:
    "Hassan is a Computer Science undergraduate at Habib University (class of 2027) and an AI/Automation Developer at Office Automation Services in Karachi. He has two peer-reviewed NLP publications — placing 2nd internationally at SemEval-2026 (Tatar) and 10th globally at CLEF-2026 FinMMEval — and builds LLM-powered automation systems used in production.",
  lookingFor:
    "AI/ML engineering and NLP research opportunities — internships, research collaborations, or part-time roles (remote or Karachi), plus graduate school pathways in NLP/ML.",

  sections: {
    about: {
      keywords: [
        "about",
        "who",
        "yourself",
        "bio",
        "hobby",
        "hobbies",
        "location",
        "karachi",
        "fun",
        "person",
        "like",
      ],
      fallbackText:
        "Hassan is a Computer Science student at Habib University in Karachi, Pakistan (B.S. expected 2027) who works part-time as an AI/Automation Developer at Office Automation Services. He's a published NLP researcher with two papers (SemEval-2026, CLEF-2026), an open-source contributor to Google Summer of Code organizations including Gemini CLI, and he serves on Habib University's student communications cabinet. He's looking for AI/ML engineering and research opportunities.",
      facts: [
        "B.S. Computer Science at Habib University, Karachi — expected 2027",
        "Works as AI/Automation Developer at Office Automation Services since June 2024, alongside his studies",
        "Two peer-reviewed NLP publications: SemEval-2026 (2nd place in Tatar) and CLEF-2026 FinMMEval (10th globally)",
        "Open-source contributor to Google Summer of Code organizations, including Gemini CLI (8 PRs submitted, 2 merged)",
        "Member of the Communications Cabinet in Habib University student governance (2026)",
        "Directed an inter-college STEM olympiad in 2023, leading a team of student organisers",
        "Speaks English (fluent) and Urdu (native)",
      ],
    },

    projects: {
      keywords: [
        "project",
        "built",
        "portfolio",
        "app",
        "github",
        "side",
        "chatbot",
        "game",
        "automation",
        "build",
      ],
      fallbackText:
        "Hassan's standout projects: (1) an AI chatbot with tool integration — a locally deployed LLM assistant (Python, Ollama, LangChain, FastAPI) with a multi-agent pipeline, deployed into the GAMA Suite platform serving 1000+ customers; (2) a Sequence board-game AI using Minimax with alpha–beta pruning, built as a real-time multiplayer app with FastAPI, Next.js and WebSockets; and (3) production automation pipelines at work that collect shipment data from 10+ carrier portals and convert unstructured documents into structured datasets with LLMs. This portfolio site itself is also his work.",
      items: [
        {
          name: "AI Chatbot with Tool Integration",
          role: "Solo developer",
          problem:
            "A locally deployed LLM assistant with tool-calling for external APIs and function execution, avoiding third-party inference dependencies.",
          stack: ["Python", "Ollama", "LangChain", "FastAPI"],
          outcome:
            "Multi-agent modular pipeline (query refinement → tool invocation → output formatting) deployed into the GAMA Suite platform serving 1000+ customers.",
          link: "https://github.com/hassan09070",
        },
        {
          name: "Sequence Board Game AI",
          role: "Solo developer",
          problem:
            "An adversarial search agent for the Sequence board game with multiple difficulty levels, playable in real time online.",
          stack: ["Python", "FastAPI", "Next.js", "WebSockets"],
          outcome:
            "Minimax with alpha–beta pruning and custom heuristic evaluation over board states; real-time multiplayer full-stack app with a WebSocket-driven Next.js frontend.",
          link: "https://github.com/hassan09070",
        },
        {
          name: "Carrier & Cargo Automation Suite (Office Automation Services)",
          role: "AI/Automation Developer",
          problem:
            "Manual tracking and booking of cargo across many shipping-carrier portals.",
          stack: ["Python", "Selenium", "Gemini API", "MongoDB"],
          outcome:
            "Automation pipelines collecting shipment tracking data from 10+ carrier portals, an AI document-processing pipeline standardising unstructured documents, and a cargo booking system centralising multi-carrier bookings.",
          link: "",
        },
        {
          name: "This portfolio",
          role: "Solo developer",
          problem:
            "A portfolio that proves engineering skill instead of listing it — built as an AI chat app.",
          stack: ["Next.js", "TypeScript", "Anthropic API", "Supabase", "Tailwind"],
          outcome:
            "Streaming AI twin grounded in his résumé, with a zero-cost offline fallback engine, rate limiting, and prompt-injection handling.",
          link: "https://github.com/hassan09070",
        },
      ],
    },

    experience: {
      keywords: [
        "experience",
        "work",
        "job",
        "company",
        "role",
        "career",
        "intern",
        "open source",
        "gsoc",
        "professional",
        "employer",
      ],
      fallbackText:
        "Hassan has been an AI/Automation Developer at Office Automation Services in Karachi since June 2024, where he builds automation pipelines for 10+ shipping-carrier portals, AI document-processing pipelines using LLMs, and a centralised cargo booking system. Since December 2025 he's also an open-source contributor to Google Summer of Code organizations — including Gemini CLI — with 8 pull requests submitted and 2 merged.",
      items: [
        {
          company: "Office Automation Services",
          title: "AI / Automation Developer",
          period: "Jun 2024 – Present",
          location: "Karachi, Pakistan",
          achievements: [
            "Built automation pipelines collecting shipment tracking data from 10+ carrier portals, extracting delivery status and logistics metadata for daily cargo monitoring",
            "Developed an AI-driven document processing pipeline using the Gemini API to convert heterogeneous, unstructured document formats into standardised structured datasets",
            "Engineered a cargo booking automation system submitting bookings across multiple carrier portals via APIs and scripted workflows, centralising them into a single internal system",
          ],
        },
        {
          company: "Open Source (Google Summer of Code organizations)",
          title: "Contributor",
          period: "Dec 2025 – Present",
          location: "Remote",
          achievements: [
            "Contributed to 3 open-source codebases including Gemini CLI, submitting 8 pull requests with 2 merged",
            "Performed code review, bug triage, and feature implementation in collaboration with upstream maintainers",
            "Gained experience navigating large unfamiliar codebases and reproducing reported issues",
          ],
        },
      ],
    },

    education: {
      keywords: [
        "education",
        "degree",
        "university",
        "study",
        "gpa",
        "school",
        "bachelor",
        "master",
        "coursework",
        "habib",
        "student",
        "graduate",
      ],
      fallbackText:
        "Hassan is pursuing a B.S. in Computer Science at Habib University's Dhanani School of Science & Engineering in Karachi, Pakistan (2023 – expected 2027). Relevant coursework includes Introduction to Large Language Models, Machine Learning, Artificial Intelligence, Data Structures & Algorithms, Linear Algebra, Probability & Statistics, and Database Systems. He also serves on the student governance Communications Cabinet.",
      items: [
        {
          school: "Habib University — Dhanani School of Science & Engineering",
          degree: "B.S. in Computer Science",
          period: "2023 – 2027 (expected)",
          notes:
            "Relevant coursework: Introduction to Large Language Models (CS/CE 335/466), Machine Learning, Artificial Intelligence, Data Structures & Algorithms, Linear Algebra, Probability & Statistics, Database Systems.",
        },
      ],
    },

    research: {
      keywords: [
        "research",
        "paper",
        "thesis",
        "publication",
        "ml",
        "ai",
        "nlp",
        "semeval",
        "clef",
        "sentiment",
        "rag",
        "llm",
      ],
      fallbackText:
        "Hassan has two peer-reviewed NLP publications. (1) SemEval-2026 Task 3 (second author): a four-stage multilingual transformer pipeline for Dimensional Aspect-Based Sentiment Analysis — ranked 2nd internationally in Tatar and 6th in Russian. (2) CLEF-2026 FinMMEval Task 2 (joint first author): a Structure-Aware Hybrid RAG pipeline with Mixture-of-Experts for cross-lingual financial QA — placed 10th globally on the blind test set. His advisors are Dr. Abdul Samad and Dr. Faisal Alvi at Habib University.",
      items: [
        {
          title:
            "Habib University at SemEval-2026 Task 3: A Pipeline Approach for Dimensional Aspect-Based Sentiment Analysis",
          venue:
            "Proceedings of the 20th International Workshop on Semantic Evaluation (SemEval-2026), ACL, pp. 3449–3459",
          year: "2026",
          summary:
            "Second author. Four-stage multilingual transformer pipeline (extraction, aspect–opinion pairing, category classification, valence–arousal regression) across six languages and four domains. Ranked 2nd internationally in Tatar and 6th in Russian; best-system RMSE 0.5333 (Subtask 1), cF1 0.5492 (Subtask 2). Designed regression stabilisation strategies (label rescaling, Gaussian label noise, CCC loss, Savitzky–Golay smoothing) cutting dev RMSE from 0.9572 to 0.9366, and ran augmentation ablations that uncovered a cross-lingual regularisation effect from external Chinese data.",
          link: "https://aclanthology.org/volumes/2026.semeval-1/",
        },
        {
          title:
            "HU_LLM_Fin @ FinMMEval 2026 Task 2: A Structure-Aware Hybrid RAG Pipeline utilizing Mixture-of-Experts",
          venue:
            "CLEF 2026 Working Notes, CEUR Workshop Proceedings (accepted, in press)",
          year: "2026",
          summary:
            "Joint first author. Cross-lingual QA over SEC financial tables and multilingual news in five languages: co-designed a row-aware chunking algorithm preserving table structure, two-stage partitioned retrieval fusing sparse + dense signals with a cross-encoder reranker, and a Mixture-of-Experts generation layer with scratchpad reasoning. Placed 10th globally on the official blind test set (ROUGE-1 0.3958 Easy / 0.3437 Expert). Camera-ready in press at CEUR-WS (CLEF 2026 Working Notes, Sept 2026) — email Hassan for the preprint.",
          link: "",
        },
      ],
      awards: [
        "2nd place (Tatar), 6th place (Russian) — SemEval-2026 Task 3: Dimensional Sentiment Regression (2026)",
        "10th place globally — CLEF-2026 FinMMEval Lab, Task 2 (PolyFiQA) official blind test set (2026)",
        "5th place (Tatar), 6th place (Russian and Ukrainian) — SemEval-2026 Task 3: Triplet Extraction (2026)",
      ],
    },

    skills: {
      keywords: [
        "skill",
        "stack",
        "language",
        "framework",
        "tech",
        "tools",
        "python",
        "pytorch",
        "typescript",
      ],
      fallbackText:
        "Hassan's core stack: Python, C++, C, JavaScript, and SQL for languages; PyTorch, Hugging Face Transformers, and LangChain for ML/NLP; FastAPI, Next.js, React, Selenium, Git, MongoDB, PostgreSQL, Linux, Google Colab and Kaggle for frameworks and tools. He speaks fluent English and native Urdu.",
      groups: {
        languages: ["Python", "C++", "C", "JavaScript", "SQL"],
        mlNlp: ["PyTorch", "Hugging Face Transformers", "LangChain"],
        frameworks: [
          "FastAPI",
          "Next.js",
          "React.js",
          "Selenium",
          "Git",
          "MongoDB",
          "PostgreSQL",
          "Linux",
          "Google Colab",
          "Kaggle",
        ],
        spoken: ["English (fluent)", "Urdu (native)"],
      },
    },
  },

  faq: [
    {
      q: "Is he open to relocation?",
      a: "He's based in Karachi and completing his B.S. at Habib University (expected 2027), so until graduation he's best suited to remote or Karachi-based roles. He's open to relocation after graduating.",
    },
    {
      q: "Is he available for full-time work?",
      a: "He's currently a full-time student who works part-time as an AI/Automation Developer. He's available for internships, research collaborations, and part-time or remote roles now, and full-time roles after graduating in 2027.",
    },
    {
      q: "How can I contact him?",
      a: "Email ms09070@st.habib.edu.pk, or reach him on LinkedIn (linkedin.com/in/hassanshahzad-hu27). His résumé PDF is in the sidebar.",
    },
    {
      q: "Who can vouch for his research?",
      a: "Dr. Abdul Samad (abdul.samad@sse.habib.edu.pk) and Dr. Faisal Alvi (faisal.alvi@sse.habib.edu.pk), both at the Dhanani School of Science & Engineering, Habib University, have supervised his published research.",
    },
  ],

  personality:
    "Friendly, concise, lightly witty. Enthusiastic about NLP and automation. Uses at most one emoji per answer.",
} as const;

export type Profile = typeof profile;
export type SectionKey = keyof typeof profile.sections;
