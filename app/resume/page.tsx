import type { Metadata } from "next";
import Link from "next/link";
import { getProfile } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  return {
    title: `${profile.name} — Résumé`,
    description: profile.summary,
  };
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-8">
      <h2 className="border-b border-line pb-1 font-display text-xl font-semibold text-ink">
        {title}
      </h2>
      <div className="mt-3 space-y-4">{children}</div>
    </section>
  );
}

export default async function ResumePage() {
  const profile = await getProfile();
  const { sections } = profile;
  return (
    <div className="resume-page mx-auto max-w-3xl px-6 py-10">
      <div className="no-print mb-6 flex items-center justify-between text-[13px]">
        <Link href="/" className="text-accent hover:underline">
          ← Back to the chat
        </Link>
        <a
          href={profile.links.resumePdf}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-accent px-4 py-1.5 font-medium text-accent-contrast"
        >
          Download PDF
        </a>
      </div>

      <header>
        <h1 className="font-display text-3xl font-bold text-ink">
          {profile.name}
        </h1>
        <p className="mt-1 text-ink-muted">{profile.title}</p>
        <p className="mt-2 text-[14px] text-ink-muted">
          {profile.location} ·{" "}
          <a href={`mailto:${profile.email}`} className="text-accent">
            {profile.email}
          </a>{" "}
          ·{" "}
          <a
            href={profile.links.github}
            className="text-accent"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>{" "}
          ·{" "}
          <a
            href={profile.links.linkedin}
            className="text-accent"
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn
          </a>
        </p>
        <p className="mt-4 leading-relaxed text-ink">{profile.summary}</p>
      </header>

      <Section title="Experience">
        {sections.experience.items.map((job) => (
          <div key={job.company}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h3 className="font-semibold text-ink">
                {job.title} — {job.company}
              </h3>
              <p className="text-[13px] text-ink-muted">
                {job.period} · {job.location}
              </p>
            </div>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[14px] leading-relaxed text-ink">
              {job.achievements.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
        ))}
      </Section>

      <Section title="Research & Publications">
        {sections.research.items.map((paper) => (
          <div key={paper.title}>
            <h3 className="font-semibold text-ink">{paper.title}</h3>
            <p className="text-[13px] italic text-ink-muted">
              {paper.venue} · {paper.year}
            </p>
            <p className="mt-1 text-[14px] leading-relaxed text-ink">
              {paper.summary}
            </p>
          </div>
        ))}
        <div>
          <h3 className="font-semibold text-ink">Honors & Awards</h3>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[14px] text-ink">
            {sections.research.awards.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
      </Section>

      <Section title="Projects">
        {sections.projects.items.map((p) => (
          <div key={p.name}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h3 className="font-semibold text-ink">{p.name}</h3>
              <p className="text-[13px] text-ink-muted">
                {p.stack.join(" · ")}
              </p>
            </div>
            <p className="mt-1 text-[14px] leading-relaxed text-ink">
              {p.problem} {p.outcome}
            </p>
          </div>
        ))}
      </Section>

      <Section title="Education">
        {sections.education.items.map((e) => (
          <div key={e.school}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h3 className="font-semibold text-ink">{e.school}</h3>
              <p className="text-[13px] text-ink-muted">{e.period}</p>
            </div>
            <p className="text-[14px] text-ink">{e.degree}</p>
            <p className="mt-1 text-[14px] leading-relaxed text-ink-muted">
              {e.notes}
            </p>
          </div>
        ))}
      </Section>

      <Section title="Skills">
        <ul className="space-y-1 text-[14px] text-ink">
          <li>
            <strong>Languages:</strong>{" "}
            {sections.skills.groups.languages.join(", ")}
          </li>
          <li>
            <strong>ML / NLP:</strong> {sections.skills.groups.mlNlp.join(", ")}
          </li>
          <li>
            <strong>Frameworks & tools:</strong>{" "}
            {sections.skills.groups.frameworks.join(", ")}
          </li>
          <li>
            <strong>Spoken:</strong> {sections.skills.groups.spoken.join(", ")}
          </li>
        </ul>
      </Section>

      <footer className="no-print mt-10 border-t border-line pt-4 text-[13px] text-ink-muted">
        This page is rendered from the same data that powers the{" "}
        <Link href="/" className="text-accent hover:underline">
          AI chat
        </Link>
        . {profile.lookingFor}
      </footer>
    </div>
  );
}
