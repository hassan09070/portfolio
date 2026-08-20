import type { ConversationSlug } from "@/lib/types";

export const suggestions: Record<ConversationSlug, string[]> = {
  welcome: [
    "What's his strongest project?",
    "Summarize his experience in 3 bullets",
    "Tell me about his research",
    "How can I contact him?",
  ],
  about: [
    "What's he looking for next?",
    "Show his skills",
    "How can I contact him?",
  ],
  projects: [
    "Which project is most technically impressive?",
    "What stack does he use most?",
    "Tell me about the GAMA Suite chatbot",
  ],
  experience: [
    "Biggest achievement?",
    "What does he do at Office Automation Services?",
    "Tell me about his open-source work",
  ],
  education: [
    "Any awards?",
    "What did his coursework focus on?",
    "What's Habib University?",
  ],
  research: [
    "Explain his research like I'm five",
    "Where can I read the papers?",
    "What was his role in each paper?",
  ],
};
