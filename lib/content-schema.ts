import { z } from "zod";

// Zod schemas for CMS-editable profile sections. Every admin write is
// validated against these so bad JSON can never reach the system prompt
// or /resume.

const sectionBase = {
  keywords: z.array(z.string()),
  fallbackText: z.string().min(1),
};

export const sectionSchemas = {
  top: z.object({
    name: z.string().min(1),
    firstName: z.string().min(1),
    title: z.string().min(1),
    location: z.string(),
    email: z.string().email(),
    phone: z.string(),
    links: z.object({
      github: z.string().url(),
      linkedin: z.string().url(),
      resumePdf: z.string().min(1),
    }),
    summary: z.string().min(1),
    lookingFor: z.string().min(1),
    personality: z.string().min(1),
  }),
  about: z.object({ ...sectionBase, facts: z.array(z.string()) }),
  projects: z.object({
    ...sectionBase,
    items: z.array(
      z.object({
        name: z.string().min(1),
        role: z.string(),
        problem: z.string(),
        stack: z.array(z.string()),
        outcome: z.string(),
        link: z.string(),
      })
    ),
  }),
  experience: z.object({
    ...sectionBase,
    items: z.array(
      z.object({
        company: z.string().min(1),
        title: z.string().min(1),
        period: z.string(),
        location: z.string(),
        achievements: z.array(z.string()),
      })
    ),
  }),
  education: z.object({
    ...sectionBase,
    items: z.array(
      z.object({
        school: z.string().min(1),
        degree: z.string(),
        period: z.string(),
        notes: z.string(),
      })
    ),
  }),
  research: z.object({
    ...sectionBase,
    items: z.array(
      z.object({
        title: z.string().min(1),
        venue: z.string(),
        year: z.string(),
        summary: z.string(),
        link: z.string(),
      })
    ),
    awards: z.array(z.string()),
  }),
  skills: z.object({
    ...sectionBase,
    groups: z.object({
      languages: z.array(z.string()),
      mlNlp: z.array(z.string()),
      frameworks: z.array(z.string()),
      spoken: z.array(z.string()),
    }),
  }),
  faq: z.array(z.object({ q: z.string().min(1), a: z.string().min(1) })),
} as const;

export type EditableSection = keyof typeof sectionSchemas;

export const editableSections = Object.keys(
  sectionSchemas
) as EditableSection[];

export function isEditableSection(s: string): s is EditableSection {
  return s in sectionSchemas;
}

/** The widened (non-literal) profile shape all server consumers use. */
export interface AppProfile {
  name: string;
  firstName: string;
  title: string;
  location: string;
  email: string;
  phone: string;
  links: { github: string; linkedin: string; resumePdf: string };
  summary: string;
  lookingFor: string;
  personality: string;
  sections: {
    about: z.infer<(typeof sectionSchemas)["about"]>;
    projects: z.infer<(typeof sectionSchemas)["projects"]>;
    experience: z.infer<(typeof sectionSchemas)["experience"]>;
    education: z.infer<(typeof sectionSchemas)["education"]>;
    research: z.infer<(typeof sectionSchemas)["research"]>;
    skills: z.infer<(typeof sectionSchemas)["skills"]>;
  };
  faq: z.infer<(typeof sectionSchemas)["faq"]>;
}
