"use client";

import { useCallback, useEffect, useState } from "react";
import { profile } from "@/content/profile";
import { START_TOUR_EVENT } from "@/lib/chat-store";

interface TourStep {
  target?: string; // data-tour attribute of the highlighted element
  sidebar?: boolean; // needs the mobile drawer open to be visible
  title: string;
  body: string;
}

const STEPS: TourStep[] = [
  {
    title: "👋 Welcome!",
    body: `This portfolio works like a chat app — you talk to ${profile.firstName}'s AI twin instead of scrolling a page. Want a quick tour?`,
  },
  {
    target: "composer",
    title: "Ask anything",
    body: `This is the main chat. Type any question about ${profile.firstName} — his projects, research, skills, availability — and his AI answers instantly.`,
  },
  {
    target: "conversations",
    sidebar: true,
    title: "Ready-made chats",
    body: "The sidebar has pre-written conversations — About, Projects, Experience, Education and Research. Open any of them for a guided read, then keep asking follow-ups.",
  },
  {
    target: "new-chat",
    sidebar: true,
    title: "Start fresh anytime",
    body: "“New chat” always opens a clean conversation. Your previous chats stay in the sidebar under Recents.",
  },
  {
    target: "resume",
    sidebar: true,
    title: "Need the classic résumé?",
    body: "Download the PDF here any time — or open “Prefer a classic page?” for a printable version.",
  },
  {
    title: "That's it 🎉",
    body: `Go ahead — ask ${profile.firstName}'s AI anything. Enjoy!`,
  },
];

const DONE_KEY = "portfolio.tour.done";

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

export default function Tour({
  onSidebarChange,
}: {
  onSidebarChange: (open: boolean) => void;
}) {
  const [step, setStep] = useState(-1); // -1 = hidden
  const [box, setBox] = useState<Box | null>(null);

  // show once on first visit; replayable via the sidebar link
  useEffect(() => {
    const id = setTimeout(() => {
      try {
        if (!localStorage.getItem(DONE_KEY)) setStep(0);
      } catch {}
    }, 800);
    const onStart = () => setStep(0);
    window.addEventListener(START_TOUR_EVENT, onStart);
    return () => {
      clearTimeout(id);
      window.removeEventListener(START_TOUR_EVENT, onStart);
    };
  }, []);

  const current = step >= 0 ? STEPS[step] : null;

  // measure the highlighted element (opening the mobile drawer if needed)
  useEffect(() => {
    if (!current) return;
    const isMobile = window.innerWidth < 768;
    if (current.sidebar && isMobile) onSidebarChange(true);
    else if (!current.sidebar && isMobile) onSidebarChange(false);

    const measure = () => {
      if (!current.target) {
        setBox(null);
        return;
      }
      const els = Array.from(
        document.querySelectorAll<HTMLElement>(`[data-tour="${current.target}"]`)
      );
      const el = els.find((e) => e.offsetWidth > 0) ?? els[0];
      if (!el) {
        setBox(null);
        return;
      }
      const r = el.getBoundingClientRect();
      setBox({ top: r.top, left: r.left, width: r.width, height: r.height });
    };

    const id = setTimeout(measure, current.sidebar && isMobile ? 280 : 60);
    window.addEventListener("resize", measure);
    return () => {
      clearTimeout(id);
      window.removeEventListener("resize", measure);
    };
  }, [current, onSidebarChange]);

  const finish = useCallback(() => {
    try {
      localStorage.setItem(DONE_KEY, "1");
    } catch {}
    onSidebarChange(false);
    setStep(-1);
  }, [onSidebarChange]);

  // Esc exits the tour
  useEffect(() => {
    if (step < 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [step, finish]);

  if (!current) return null;

  const isIntro = step === 0;
  const isLast = step === STEPS.length - 1;

  // card placement: under the spotlight if there's room, else above; clamped
  const vw = typeof window !== "undefined" ? window.innerWidth : 1024;
  const vh = typeof window !== "undefined" ? window.innerHeight : 768;
  const cardW = Math.min(320, vw - 24);
  let cardStyle: React.CSSProperties;
  if (box) {
    const below = box.top + box.height + 12;
    const top = below + 180 < vh ? below : Math.max(12, box.top - 190);
    const left = Math.min(Math.max(12, box.left), vw - cardW - 12);
    cardStyle = { position: "fixed", top, left, width: cardW };
  } else {
    cardStyle = {
      position: "fixed",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      width: cardW,
    };
  }

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Site tour">
      {/* dim / spotlight */}
      {box ? (
        <div
          aria-hidden
          className="pointer-events-none fixed rounded-xl border-2 border-accent transition-all duration-200"
          style={{
            top: box.top - 6,
            left: box.left - 6,
            width: box.width + 12,
            height: box.height + 12,
            boxShadow: "0 0 0 9999px rgba(26, 28, 18, 0.55)",
          }}
        />
      ) : (
        <div aria-hidden className="fixed inset-0 bg-[rgba(26,28,18,0.55)]" />
      )}

      {/* card */}
      <div
        style={cardStyle}
        className="rounded-[16px] border border-line bg-bg-elevated p-4 shadow-xl"
      >
        <p className="font-display text-[16px] font-semibold text-ink">
          {current.title}
        </p>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-muted">
          {current.body}
        </p>
        <div className="mt-3 flex items-center gap-2">
          {!isIntro && !isLast && (
            <span className="text-[11px] text-ink-muted">
              {step} / {STEPS.length - 2}
            </span>
          )}
          <span className="flex-1" />
          {isIntro ? (
            <>
              <button
                type="button"
                onClick={finish}
                className="rounded-full px-3 py-1.5 text-[13px] text-ink-muted hover:text-ink"
              >
                No thanks
              </button>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-full bg-accent px-4 py-1.5 text-[13px] font-medium text-accent-contrast"
              >
                Show me around
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={finish}
                className="rounded-full px-3 py-1.5 text-[13px] text-ink-muted hover:text-ink"
              >
                Skip
              </button>
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="rounded-full border border-line px-3 py-1.5 text-[13px] text-ink hover:bg-bg-sidebar"
                >
                  Back
                </button>
              )}
              <button
                type="button"
                onClick={() => (isLast ? finish() : setStep(step + 1))}
                className="rounded-full bg-accent px-4 py-1.5 text-[13px] font-medium text-accent-contrast"
              >
                {isLast ? "Finish" : "Next"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
