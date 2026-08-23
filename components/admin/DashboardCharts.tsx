"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";

// Single-series magnitude charts: one accent hue on neutral surfaces (palette
// validated with the dataviz six-checks script). Text stays in ink tokens.

export interface DayPoint {
  day: string;
  value: number;
}
export interface NamedCount {
  name: string;
  count: number;
}

const ACCENT = "var(--accent)";
const GRID = "var(--border)";
const MUTED = "var(--ink-muted)";

const tooltipStyle = {
  background: "var(--bg-elevated)",
  border: "1px solid var(--border)",
  borderRadius: 10,
  fontSize: 12,
  color: "var(--ink)",
};

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[16px] border border-line bg-bg-elevated p-4">
      <h2 className="text-[13px] font-semibold text-ink">{title}</h2>
      <div className="mt-3 h-56">{children}</div>
    </section>
  );
}

function DaysLine({ data, name }: { data: DayPoint[]; name: string }) {
  const interval = Math.max(0, Math.ceil(data.length / 8) - 1);
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid stroke={GRID} strokeDasharray="0" vertical={false} />
        <XAxis
          dataKey="day"
          tick={{ fill: MUTED, fontSize: 11 }}
          tickLine={false}
          axisLine={{ stroke: GRID }}
          interval={interval}
        />
        <YAxis
          tick={{ fill: MUTED, fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
          width={46}
        />
        <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: GRID }} />
        <Line
          type="monotone"
          dataKey="value"
          name={name}
          stroke={ACCENT}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: ACCENT, stroke: "var(--bg-elevated)", strokeWidth: 2 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

function CountsBar({ data, name }: { data: NamedCount[]; name: string }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 0, right: 28, left: 8, bottom: 0 }}
        barCategoryGap="28%"
      >
        <CartesianGrid stroke={GRID} horizontal={false} />
        <XAxis
          type="number"
          tick={{ fill: MUTED, fontSize: 11 }}
          tickLine={false}
          axisLine={{ stroke: GRID }}
          allowDecimals={false}
        />
        <YAxis
          type="category"
          dataKey="name"
          tick={{ fill: MUTED, fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          width={110}
        />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--bg-sidebar)" }} />
        <Bar
          dataKey="count"
          name={name}
          fill={ACCENT}
          radius={[0, 4, 4, 0]}
          maxBarSize={16}
        >
          {data.map((d) => (
            <Cell key={d.name} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function DashboardCharts({
  visitors,
  questions,
  topPaths,
  models,
}: {
  visitors: DayPoint[];
  questions: DayPoint[];
  topPaths: NamedCount[];
  models: NamedCount[];
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title="Unique visitors per day">
        <DaysLine data={visitors} name="visitors" />
      </Panel>
      <Panel title="Questions asked per day">
        <DaysLine data={questions} name="questions" />
      </Panel>
      <Panel title="Most-visited pages">
        {topPaths.length === 0 ? (
          <p className="text-[13px] text-ink-muted">No pageviews yet.</p>
        ) : (
          <CountsBar data={topPaths} name="views" />
        )}
      </Panel>
      <Panel title="Answers by model">
        {models.length === 0 ? (
          <p className="text-[13px] text-ink-muted">No answers yet.</p>
        ) : (
          <CountsBar data={models} name="answers" />
        )}
      </Panel>
    </div>
  );
}
