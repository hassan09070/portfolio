import Link from "next/link";
import { getSupabase } from "@/lib/supabase";
import DashboardCharts, {
  type DayPoint,
  type NamedCount,
} from "@/components/admin/DashboardCharts";

export const dynamic = "force-dynamic";

const RANGES = [7, 30, 90] as const;
type Range = (typeof RANGES)[number];

interface EventRow {
  created_at: string;
  session_id: string;
  ip_hash: string;
  type: string;
  path: string;
  duration_ms: number | null;
}

interface LogRow {
  created_at: string;
  used_fallback: boolean;
  model: string | null;
}

function dayKey(iso: string): string {
  return iso.slice(0, 10);
}

function sinceIso(rangeDays: number): string {
  return new Date(Date.now() - rangeDays * 86_400_000).toISOString();
}

function lastNDays(n: number): string[] {
  const days: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

function StatTile({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-[16px] border border-line bg-bg-elevated p-4">
      <p className="text-[12px] font-medium uppercase tracking-wide text-ink-muted">
        {label}
      </p>
      <p className="mt-1 font-display text-2xl font-semibold text-ink">
        {value}
      </p>
      {hint && <p className="mt-0.5 text-[12px] text-ink-muted">{hint}</p>}
    </div>
  );
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const { range: rangeParam } = await searchParams;
  const range: Range = RANGES.includes(Number(rangeParam) as Range)
    ? (Number(rangeParam) as Range)
    : 30;

  const supabase = getSupabase();
  if (!supabase) {
    return (
      <p className="text-[14px] text-ink-muted">
        Supabase is not configured — set SUPABASE_URL and
        SUPABASE_SERVICE_ROLE_KEY, and run the migrations.
      </p>
    );
  }

  const since = sinceIso(range);
  const [eventsRes, logsRes] = await Promise.all([
    supabase
      .from("events")
      .select("created_at, session_id, ip_hash, type, path, duration_ms")
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(20_000),
    supabase
      .from("message_logs")
      .select("created_at, used_fallback, model")
      .gte("created_at", since)
      .limit(20_000),
  ]);

  const events = (eventsRes.data ?? []) as EventRow[];
  const logs = (logsRes.data ?? []) as LogRow[];

  const pageviews = events.filter((e) => e.type === "pageview");
  const durations = events.filter(
    (e) => e.type === "duration" && (e.duration_ms ?? 0) > 0
  );

  // ── stat tiles ────────────────────────────────────────────────────────────
  const uniqueVisitors = new Set(pageviews.map((e) => e.ip_hash)).size;
  const totalViews = pageviews.length;

  // avg time on site: total visible time per session, averaged
  const perSession = new Map<string, number>();
  for (const d of durations) {
    perSession.set(
      d.session_id,
      (perSession.get(d.session_id) ?? 0) + (d.duration_ms ?? 0)
    );
  }
  const sessionTimes = [...perSession.values()];
  const avgMs = sessionTimes.length
    ? sessionTimes.reduce((a, b) => a + b, 0) / sessionTimes.length
    : 0;
  const avgTime =
    avgMs >= 60_000
      ? `${Math.floor(avgMs / 60_000)}m ${Math.round((avgMs % 60_000) / 1000)}s`
      : `${Math.round(avgMs / 1000)}s`;

  const questions = logs.length;
  const fallbackRate = questions
    ? Math.round((logs.filter((l) => l.used_fallback).length / questions) * 100)
    : 0;

  // ── charts data ───────────────────────────────────────────────────────────
  const days = lastNDays(range);

  const viewsByDay = new Map<string, Set<string>>();
  for (const e of pageviews) {
    const k = dayKey(e.created_at);
    if (!viewsByDay.has(k)) viewsByDay.set(k, new Set());
    viewsByDay.get(k)!.add(e.ip_hash);
  }
  const visitorsSeries: DayPoint[] = days.map((d) => ({
    day: d.slice(5),
    value: viewsByDay.get(d)?.size ?? 0,
  }));

  const questionsByDay = new Map<string, number>();
  for (const l of logs) {
    const k = dayKey(l.created_at);
    questionsByDay.set(k, (questionsByDay.get(k) ?? 0) + 1);
  }
  const questionsSeries: DayPoint[] = days.map((d) => ({
    day: d.slice(5),
    value: questionsByDay.get(d) ?? 0,
  }));

  const pathCounts = new Map<string, number>();
  for (const e of pageviews) {
    pathCounts.set(e.path, (pathCounts.get(e.path) ?? 0) + 1);
  }
  const topPaths: NamedCount[] = [...pathCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, count]) => ({ name, count }));

  const modelCounts = new Map<string, number>();
  for (const l of logs) {
    const name = l.used_fallback
      ? "offline fallback"
      : (l.model ?? "unknown").replace(/^[^/]+\//, "").replace(/:free$/, "");
    modelCounts.set(name, (modelCounts.get(name) ?? 0) + 1);
  }
  const models: NamedCount[] = [...modelCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-xl font-semibold text-ink">
          Dashboard
        </h1>
        <div className="flex gap-1" role="group" aria-label="Date range">
          {RANGES.map((r) => (
            <Link
              key={r}
              href={`/admin/dashboard?range=${r}`}
              className={`rounded-full px-3 py-1 text-[13px] font-medium ${
                r === range
                  ? "bg-accent-soft text-accent"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              {r}d
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label="Unique visitors"
          value={String(uniqueVisitors)}
          hint={`${totalViews} pageviews`}
        />
        <StatTile
          label="Avg time on site"
          value={avgTime}
          hint={`${sessionTimes.length} sessions measured`}
        />
        <StatTile label="Questions asked" value={String(questions)} />
        <StatTile
          label="Offline fallback"
          value={`${fallbackRate}%`}
          hint="of answers"
        />
      </div>

      <DashboardCharts
        visitors={visitorsSeries}
        questions={questionsSeries}
        topPaths={topPaths}
        models={models}
      />
    </div>
  );
}
