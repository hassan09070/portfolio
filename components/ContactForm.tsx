"use client";

import { useState } from "react";
import { profile } from "@/content/profile";

type State = "idle" | "sending" | "sent" | "error";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [state, setState] = useState<State>("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim() || state === "sending") return;
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, website }),
      });
      if (!res.ok) throw new Error();
      setState("sent");
    } catch {
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <div className="rounded-[16px] border border-line bg-bg-elevated p-4 text-[14px]">
        ✅ Message sent — {profile.firstName} will get back to you. You can also
        email him directly at{" "}
        <a href={`mailto:${profile.email}`} className="text-accent underline">
          {profile.email}
        </a>
        .
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-2.5 rounded-[16px] border border-line bg-bg-elevated p-4"
    >
      <p className="text-[13px] font-semibold text-ink">
        Leave {profile.firstName} a message
      </p>
      <div className="grid gap-2.5 sm:grid-cols-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name (optional)"
          aria-label="Your name"
          className="rounded-[10px] border border-line bg-bg px-3 py-2 text-[14px] text-ink placeholder:text-ink-muted"
        />
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email (optional)"
          aria-label="Your email"
          type="email"
          className="rounded-[10px] border border-line bg-bg px-3 py-2 text-[14px] text-ink placeholder:text-ink-muted"
        />
      </div>
      {/* honeypot — humans never see or fill this */}
      <input
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="hidden"
      />
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value.slice(0, 2000))}
        placeholder="Your message…"
        aria-label="Your message"
        required
        rows={3}
        className="w-full resize-y rounded-[10px] border border-line bg-bg px-3 py-2 text-[14px] text-ink placeholder:text-ink-muted"
      />
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={!message.trim() || state === "sending"}
          className="rounded-full bg-accent px-4 py-1.5 text-[13px] font-medium text-accent-contrast disabled:opacity-50"
        >
          {state === "sending" ? "Sending…" : "Send message"}
        </button>
        {state === "error" && (
          <p className="text-[12px] text-amber">
            Couldn&apos;t send — try emailing {profile.email} instead.
          </p>
        )}
      </div>
    </form>
  );
}
