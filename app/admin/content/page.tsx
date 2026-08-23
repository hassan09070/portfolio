"use client";

import { useCallback, useEffect, useState } from "react";
import SectionEditor from "@/components/admin/SectionEditor";

interface SectionRow {
  section: string;
  overridden: boolean;
  data: unknown;
}

export default function ContentPage() {
  const [rows, setRows] = useState<SectionRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/content");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = await res.json();
      setRows(body.sections);
      setError(null);
    } catch {
      setError(
        "Couldn't load content — is Supabase configured and are you logged in?"
      );
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(load, 0);
    return () => clearTimeout(id);
  }, [load, reloadKey]);

  return (
    <div>
      <h1 className="font-display text-xl font-semibold text-ink">Content</h1>
      <p className="mt-1 max-w-2xl text-[13px] text-ink-muted">
        Edit any section and save — the live site, the AI&apos;s knowledge, and
        /resume update immediately, no deploy needed. &quot;Revert to
        code&quot; restores the values shipped in the repo.
      </p>
      {error && <p className="mt-4 text-[13px] text-amber">{error}</p>}
      {!rows && !error && (
        <p className="mt-4 text-[13px] text-ink-muted">Loading…</p>
      )}
      {rows && (
        <div className="mt-4 space-y-3">
          {rows.map((r) => (
            <SectionEditor
              key={r.section}
              section={r.section}
              overridden={r.overridden}
              initialData={r.data}
              onChanged={() => setReloadKey((k) => k + 1)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
