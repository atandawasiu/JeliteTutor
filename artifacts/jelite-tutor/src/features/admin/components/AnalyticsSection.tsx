import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAdminAnalytics } from "../hooks";
import { axisTicks, formatNumber, niceCeiling } from "../format";
import { ErrorPanel, Panel, PanelHeading, StatTileSkeleton } from "./primitives";

const RANGES = [30, 90] as const;

type TooltipEntry = { value?: number | string; payload?: Record<string, number | string | null> };
type ChartTooltipProps = { active?: boolean; payload?: TooltipEntry[]; label?: string | number };

function SignupTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-md">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="font-display text-lg font-bold text-foreground">{formatNumber(Number(payload[0]?.value ?? 0))}</p>
      <p className="text-[11px] text-muted-foreground">new learners</p>
    </div>
  );
}

function AttemptsTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-md">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Week of {label}</p>
      <p className="font-display text-lg font-bold text-foreground">{formatNumber(Number(point?.attempts ?? 0))} attempts</p>
      {point?.averageScore !== null && point?.averageScore !== undefined && (
        <p className="text-[11px] text-muted-foreground">{point.averageScore}% average score</p>
      )}
    </div>
  );
}

export function AnalyticsSection() {
  const [range, setRange] = useState<(typeof RANGES)[number]>(30);
  const { data, isLoading, isError, error, refetch, isFetching } = useAdminAnalytics();

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatTileSkeleton />
          <StatTileSkeleton />
          <StatTileSkeleton />
          <StatTileSkeleton />
        </div>
        <div className="h-80 animate-pulse rounded-2xl border border-border bg-card" />
      </div>
    );
  }

  if (isError) {
    return <ErrorPanel message={(error as Error).message} onRetry={() => refetch()} retrying={isFetching} />;
  }

  if (!data) return null;

  const signupSeries = data.signupSeries.slice(-range);
  const newAccounts = signupSeries.reduce((total, point) => total + point.count, 0);
  const weeksToShow = range === 30 ? 5 : 13;
  const weeklyAttempts = data.weeklyAttempts.slice(-weeksToShow);
  const totalAttempts90 = data.weeklyAttempts.reduce((total, point) => total + point.attempts, 0);
  const signupAxisMax = niceCeiling(Math.max(...signupSeries.map((point) => point.count), 1));
  const attemptsAxisMax = niceCeiling(Math.max(...weeklyAttempts.map((point) => point.attempts), 1));

  const statTiles = [
    { label: `New accounts (${range}d)`, value: formatNumber(newAccounts), note: "Profiles created" },
    { label: "Exam attempts (90d)", value: formatNumber(totalAttempts90), note: "Across every subject" },
    {
      label: "Completion rate",
      value: data.completionRate === null ? "—" : `${data.completionRate}%`,
      note: "Attempts finished after starting",
    },
    {
      label: "Average score",
      value: data.averageScore === null ? "—" : `${data.averageScore}%`,
      note: "Across finished and partial attempts",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statTiles.map((tile) => (
          <article key={tile.label} className="rounded-2xl border border-border bg-card p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{tile.label}</p>
            <p className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground">{tile.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{tile.note}</p>
          </article>
        ))}
      </div>

      <Panel>
        <PanelHeading
          title="Account growth"
          description={`Daily signups over the last ${range} days.`}
          action={
            <div className="flex shrink-0 items-center gap-1 rounded-lg border border-border bg-secondary p-1" role="group" aria-label="Analytics range">
              {RANGES.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setRange(option)}
                  aria-pressed={range === option}
                  className={
                    range === option
                      ? "rounded-md bg-card px-2.5 py-1 text-xs font-semibold text-primary shadow-sm"
                      : "rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                  }
                >
                  {option}d
                </button>
              ))}
            </div>
          }
        />
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={signupSeries} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
              <defs>
                <linearGradient id="analytics-signup-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                minTickGap={32}
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
              />
              <YAxis
                allowDecimals={false}
                domain={[0, signupAxisMax]}
                ticks={axisTicks(signupAxisMax)}
                tickLine={false}
                axisLine={false}
                width={40}
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
              />
              <Tooltip content={<SignupTooltip />} cursor={{ stroke: "var(--border)" }} />
              <Area
                type="monotone"
                dataKey="count"
                name="New learners"
                stroke="var(--chart-1)"
                strokeWidth={2.5}
                fill="url(#analytics-signup-fill)"
                activeDot={{ r: 4 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <PanelHeading
            title="Exam attempts per week"
            description={`Weekly CBT activity for the last ${weeksToShow} weeks.`}
          />
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyAttempts} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                />
                <YAxis
                  allowDecimals={false}
                  domain={[0, attemptsAxisMax]}
                  ticks={axisTicks(attemptsAxisMax)}
                  tickLine={false}
                  axisLine={false}
                  width={40}
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                />
                <Tooltip content={<AttemptsTooltip />} cursor={{ fill: "var(--secondary)" }} />
                <Bar dataKey="attempts" name="Attempts" fill="var(--chart-1)" radius={[6, 6, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel>
          <PanelHeading title="Learner engagement" description="How many learners are actively practising." />
          <dl className="space-y-3">
            {[
              { label: "Active in the last 7 days", value: data.activeLearners7Days, hint: "distinct learners with an attempt" },
              { label: "Active in the last 30 days", value: data.activeLearners30Days, hint: "distinct learners with an attempt" },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-border/70 bg-secondary/40 p-4">
                <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{item.label}</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-foreground">{formatNumber(item.value)}</dd>
                <p className="text-xs text-muted-foreground">{item.hint}</p>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Engagement counts come from the attempts table. If row-level security limits attempts to the signed-in
            learner, these figures only include rows the dashboard can read.
          </p>
        </Panel>
      </div>

      <Panel>
        <PanelHeading title="Subject mix" description="Share of exam attempts over the last 90 days." />
        {data.topSubjects.length === 0 ? (
          <p className="rounded-xl bg-secondary/70 p-5 text-sm text-muted-foreground">
            No exam attempts recorded in the last 90 days yet.
          </p>
        ) : (
          <ul className="space-y-3">
            {data.topSubjects.map((subject) => (
              <li key={subject.id}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate font-medium text-foreground">{subject.name}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatNumber(subject.attempts)} attempts · {subject.share}%
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(subject.share, 2)}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
