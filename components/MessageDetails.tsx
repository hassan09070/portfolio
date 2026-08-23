"use client";

import { useState } from "react";
import type { MessageMeta } from "@/lib/types";

function shortModel(model: string): string {
  return model.replace(/^[^/]+\//, "").replace(/:free$/, "");
}

function fmt(n: number | undefined): string {
  return n === undefined ? "—" : n.toLocaleString();
}

export default function MessageDetails({ meta }: { meta: MessageMeta }) {
  const [open, setOpen] = useState(false);
  const secs =
    meta.latencyMs !== undefined ? (meta.latencyMs / 1000).toFixed(1) : null;

  return (
    <div className="mt-1.5">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="font-mono text-[11px] text-ink-muted transition-colors hover:text-ink"
      >
        {open ? "▾" : "▸"} {shortModel(meta.model)}
        {meta.promptTokens !== undefined && (
          <> · {fmt(meta.promptTokens)}→{fmt(meta.completionTokens)} tok</>
        )}
        {secs && <> · {secs}s</>}
      </button>
      {open && (
        <dl className="mt-1.5 grid w-fit grid-cols-[auto_auto] gap-x-4 gap-y-0.5 rounded-[10px] border border-line bg-bg-elevated px-3 py-2 font-mono text-[11px] text-ink-muted">
          <dt>model</dt>
          <dd className="text-ink">{meta.model}</dd>
          <dt>prompt tokens</dt>
          <dd className="text-ink">{fmt(meta.promptTokens)}</dd>
          <dt>completion tokens</dt>
          <dd className="text-ink">{fmt(meta.completionTokens)}</dd>
          <dt>context window</dt>
          <dd className="text-ink">
            {meta.contextWindow ? `${fmt(meta.contextWindow)} tok` : "—"}
          </dd>
          <dt>latency</dt>
          <dd className="text-ink">{secs ? `${secs}s` : "—"}</dd>
          <dt>cost</dt>
          <dd className="text-ink">
            {meta.cost !== undefined ? `$${meta.cost.toFixed(4)}` : "$0.0000"}
          </dd>
        </dl>
      )}
    </div>
  );
}
