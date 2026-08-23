"use client";

import { useState } from "react";

type SaveState = "idle" | "saving" | "saved" | "error";

export default function SectionEditor({
  section,
  overridden,
  initialData,
  onChanged,
}: {
  section: string;
  overridden: boolean;
  initialData: unknown;
  onChanged: () => void;
}) {
  const [text, setText] = useState(() => JSON.stringify(initialData, null, 2));
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<SaveState>("idle");
  const [errors, setErrors] = useState<string[]>([]);

  async function save() {
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch (e) {
      setErrors([`Invalid JSON: ${(e as Error).message}`]);
      setState("error");
      return;
    }
    setState("saving");
    setErrors([]);
    const res = await fetch("/api/admin/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section, data }),
    }).catch(() => null);
    if (res?.ok) {
      setState("saved");
      onChanged();
      setTimeout(() => setState("idle"), 1500);
    } else {
      const body = await res?.json().catch(() => null);
      setErrors(body?.issues ?? [body?.error ?? "Save failed"]);
      setState("error");
    }
  }

  async function revert() {
    if (!confirm(`Revert "${section}" to the values in code?`)) return;
    setState("saving");
    const res = await fetch("/api/admin/content", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section }),
    }).catch(() => null);
    if (res?.ok) {
      setState("idle");
      setErrors([]);
      onChanged();
    } else {
      setErrors(["Revert failed"]);
      setState("error");
    }
  }

  return (
    <div className="rounded-[16px] border border-line bg-bg-elevated">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-4 py-3 text-left"
      >
        <span className="text-[13px] text-ink-muted">{open ? "▾" : "▸"}</span>
        <span className="font-mono text-[14px] font-medium text-ink">
          {section}
        </span>
        {overridden && (
          <span className="rounded-full bg-accent-soft px-2 py-px text-[11px] font-medium text-accent">
            edited
          </span>
        )}
        <span className="flex-1" />
        {state === "saved" && (
          <span className="text-[12px] text-accent">Saved ✓</span>
        )}
      </button>

      {open && (
        <div className="border-t border-line p-4">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            rows={Math.min(24, Math.max(8, text.split("\n").length))}
            aria-label={`${section} JSON`}
            className="w-full resize-y rounded-[10px] border border-line bg-bg p-3 font-mono text-[12.5px] leading-relaxed text-ink"
          />
          {errors.length > 0 && (
            <ul className="mt-2 space-y-0.5 text-[12px] text-amber">
              {errors.map((e) => (
                <li key={e}>⚠ {e}</li>
              ))}
            </ul>
          )}
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={save}
              disabled={state === "saving"}
              className="rounded-full bg-accent px-4 py-1.5 text-[13px] font-medium text-accent-contrast disabled:opacity-50"
            >
              {state === "saving" ? "Saving…" : "Save"}
            </button>
            {overridden && (
              <button
                type="button"
                onClick={revert}
                disabled={state === "saving"}
                className="rounded-full border border-line px-4 py-1.5 text-[13px] text-ink hover:bg-bg-sidebar"
              >
                Revert to code
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
