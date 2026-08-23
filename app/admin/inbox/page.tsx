import { getSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

interface ContactRow {
  id: string;
  created_at: string;
  name: string | null;
  email: string | null;
  message: string;
}

interface LogRow {
  id: string;
  created_at: string;
  conversation: string;
  question: string;
  answer: string | null;
  used_fallback: boolean;
  model: string | null;
  latency_ms: number | null;
  flagged: boolean;
}

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function InboxPage() {
  const supabase = getSupabase();
  if (!supabase) {
    return (
      <p className="text-[14px] text-ink-muted">
        Supabase is not configured — set SUPABASE_URL and
        SUPABASE_SERVICE_ROLE_KEY, and run the migrations.
      </p>
    );
  }

  const [contacts, logs] = await Promise.all([
    supabase
      .from("contact_messages")
      .select("id, created_at, name, email, message")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("message_logs")
      .select(
        "id, created_at, conversation, question, answer, used_fallback, model, latency_ms, flagged"
      )
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  const contactRows = (contacts.data ?? []) as ContactRow[];
  const logRows = (logs.data ?? []) as LogRow[];

  return (
    <div className="space-y-8">
      <section>
        <h1 className="font-display text-xl font-semibold text-ink">
          Contact messages
        </h1>
        {contactRows.length === 0 ? (
          <p className="mt-3 text-[14px] text-ink-muted">No messages yet.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {contactRows.map((c) => (
              <li
                key={c.id}
                className="rounded-[16px] border border-line bg-bg-elevated p-4"
              >
                <div className="flex flex-wrap items-baseline gap-x-3 text-[13px] text-ink-muted">
                  <span className="font-medium text-ink">
                    {c.name || "Anonymous"}
                  </span>
                  {c.email && (
                    <a href={`mailto:${c.email}`} className="text-accent">
                      {c.email}
                    </a>
                  )}
                  <span>{fmtDate(c.created_at)}</span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-[14px] text-ink">
                  {c.message}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold text-ink">
          Visitor questions{" "}
          <span className="text-[13px] font-normal text-ink-muted">
            (last 100)
          </span>
        </h2>
        {logRows.length === 0 ? (
          <p className="mt-3 text-[14px] text-ink-muted">No questions yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-[16px] border border-line bg-bg-elevated">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-line text-ink-muted">
                  <th className="px-3 py-2 font-medium">When</th>
                  <th className="px-3 py-2 font-medium">Chat</th>
                  <th className="px-3 py-2 font-medium">Question</th>
                  <th className="px-3 py-2 font-medium">Model</th>
                  <th className="px-3 py-2 font-medium">ms</th>
                </tr>
              </thead>
              <tbody>
                {logRows.map((l) => (
                  <tr key={l.id} className="border-b border-line last:border-0">
                    <td className="whitespace-nowrap px-3 py-2 text-ink-muted">
                      {fmtDate(l.created_at)}
                    </td>
                    <td className="px-3 py-2 text-ink-muted">
                      {l.conversation}
                    </td>
                    <td className="max-w-[26rem] px-3 py-2 text-ink">
                      {l.flagged && (
                        <span
                          title="possible prompt injection"
                          className="mr-1 text-amber"
                        >
                          ⚑
                        </span>
                      )}
                      {l.question}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-ink-muted">
                      {l.used_fallback
                        ? "offline"
                        : (l.model ?? "—").replace(/^[^/]+\//, "").replace(/:free$/, "")}
                    </td>
                    <td className="px-3 py-2 text-ink-muted">
                      {l.latency_ms ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
