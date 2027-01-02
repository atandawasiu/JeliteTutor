import { useState } from "react";
import {
  Activity,
  ArrowRight,
  BookOpen,
  FileText,
  Mail,
  Newspaper,
  School,
  Sparkles,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { useAdminOverview } from "../hooks";
import { ROLE_META, ROLE_ORDER } from "../constants";
import { axisTicks, formatNumber, niceCeiling, timeAgo } from "../format";
import type { AdminRole } from "../types";
import {
  ErrorPanel,
  Panel,
  PanelHeading,
  PlanBadge,
  StatTileSkeleton,
  UserAvatar,
} from "./primitives";

type TooltipPayload = { value?: number | string };
type ChartTooltipProps = { active?: boolean; payload?: TooltipPayload[]; label?: string | number };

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

const RANGES = [14, 30, 90] as const;

const ACTION_LABELS: Record<string, string> = {
  INSERT: "Record created",
  UPDATE: "Record updated",
  DELETE: "Record deleted",
  ACCOUNT_SUSPENDED: "Account suspended",
  ACCOUNT_RESTORED: "Account restored",
  ROLES_UPDATE: "Roles changed",
  PROFILE_UPDATE: "Profile edited",
  BULK_PLAN_UPDATE: "Bulk plan change",
  PASSWORD_RESET_SENT: "Password reset sent",
};

function actionLabel(action: string): string {
  return ACTION_LABELS[action] ?? action.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
}

function actionTone(action: string): string {
  if (action === "DELETE" || action === "ACCOUNT_SUSPENDED") return "bg-destructive";
  if (action === "INSERT" || action === "ACCOUNT_RESTORED") return "bg-success";
  return "bg-primary";
}

export function OverviewSection({ onNavigate }: { onNavigate: (id: string) => void }) {
  const [range, setRange] = useState<(typeof RANGES)[number]>(30);
  const { data, isLoading, isError, error, refetch, isFetching } = useAdminOverview();

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatTileSkeleton />
          <StatTileSkeleton />
          <StatTileSkeleton />
          <StatTileSkeleton />
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="h-80 animate-pulse rounded-2xl border border-border bg-card lg:col-span-2" />
          <div className="h-80 animate-pulse rounded-2xl border border-border bg-card" />
        </div>
      </div>
    );
  }

  if (isError) {
    return <ErrorPanel message={(error as Error).message} onRetry={() => refetch()} retrying={isFetching} />;
  }

  if (!data) return null;

  const { totals, signupSeries, roleCounts, recentSignups, recentAudit } = data;
  const premiumShare = totals.users > 0 ? Math.round((totals.premium / totals.users) * 100) : 0;
  const freeCount = Math.max(totals.users - totals.premium, 0);
  const chartData = signupSeries.slice(-range);
  const signupAxisMax = niceCeiling(Math.max(...chartData.map((point) => point.count), 1));

  const statTiles = [
    {
      label: "Learners",
      value: totals.users,
      icon: Users,
      note: `+${formatNumber(totals.newLast7Days)} in the last 7 days`,
    },
    {
      label: "Premium members",
      value: totals.premium,
      icon: Sparkles,
      note: `${premiumShare}% of all learners`,
    },
    {
      label: "Exam attempts",
      value: totals.attempts,
      icon: Activity,
      note: `${formatNumber(totals.activeLearners7Days)} learners active this week`,
    },
    {
      label: "Question bank",
      value: totals.questions,
      icon: FileText,
      note: `${formatNumber(totals.exams)} exams · ${formatNumber(totals.schools)} schools`,
    },
  ];

  const planData = [
    { name: "Premium", value: totals.premium, color: "var(--chart-1)" },
    { name: "Free", value: freeCount, color: "var(--border)" },
  ];

  const maxRoleCount = Math.max(1, ...ROLE_ORDER.map((role) => roleCounts[role] ?? 0));

  const libraryItems = [
    { label: "Questions", value: totals.questions, icon: FileText },
    { label: "Exams", value: totals.exams, icon: BookOpen },
    { label: "Schools", value: totals.schools, icon: School },
    { label: "Blog posts", value: totals.posts, icon: Newspaper },
    { label: "Subscribers", value: totals.subscribers, icon: Mail },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statTiles.map((tile) => (
          <article key={tile.label} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{tile.label}</p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <tile.icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground">
              {formatNumber(tile.value)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{tile.note}</p>
          </article>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <PanelHeading
            title="Signup growth"
            description={`New learner accounts over the last ${range} days.`}
            action={
              <div className="flex shrink-0 items-center gap-1 rounded-lg border border-border bg-secondary p-1" role="group" aria-label="Signup chart range">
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
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                <defs>
                  <linearGradient id="admin-signup-fill" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#admin-signup-fill)"
                  activeDot={{ r: 4 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel>
          <PanelHeading title="Membership mix" description="How learners are split across plans." />
          {totals.users === 0 ? (
            <p className="rounded-xl bg-secondary/70 p-5 text-sm text-muted-foreground">
              No learner accounts yet. The plan split appears once people sign up.
            </p>
          ) : (
            <>
              <div className="relative mx-auto h-44 w-full max-w-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={planData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={80}
                      paddingAngle={2}
                      stroke="none"
                      startAngle={90}
                      endAngle={-270}
                    >
                      {planData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-2xl font-bold text-foreground">{premiumShare}%</span>
                  <span className="text-[11px] text-muted-foreground">premium</span>
                </div>
              </div>
              <dl className="mt-4 space-y-2">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <dt className="flex items-center gap-2 text-muted-foreground">
                    <span className="h-2.5 w-2.5 rounded-full bg-chart-1" aria-hidden="true" />
                    Premium
                  </dt>
                  <dd className="font-semibold text-foreground">{formatNumber(totals.premium)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <dt className="flex items-center gap-2 text-muted-foreground">
                    <span className="h-2.5 w-2.5 rounded-full border border-border bg-secondary" aria-hidden="true" />
                    Free
                  </dt>
                  <dd className="font-semibold text-foreground">{formatNumber(freeCount)}</dd>
                </div>
              </dl>
            </>
          )}
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <PanelHeading
            title="Newest learners"
            description="The latest accounts created on Jelite Tutor."
            action={
              <Button variant="ghost" size="sm" onClick={() => onNavigate("users")} className="shrink-0 text-primary">
                View all
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            }
          />
          {recentSignups.length === 0 ? (
            <p className="rounded-xl bg-secondary/70 p-5 text-sm text-muted-foreground">
              No learners yet — new signups will appear here.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {recentSignups.map((signup) => (
                <li key={signup.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <UserAvatar
                    user={{ fullName: signup.fullName, email: signup.email, status: signup.status }}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {signup.fullName || signup.email || "Unnamed learner"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{signup.email}</p>
                  </div>
                  <PlanBadge plan={signup.plan} />
                  <span className="hidden w-20 shrink-0 text-right text-xs text-muted-foreground sm:block">
                    {timeAgo(signup.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <PanelHeading title="Recent admin activity" description="Latest changes recorded in the audit trail." />
          {recentAudit.length === 0 ? (
            <p className="rounded-xl bg-secondary/70 p-5 text-sm text-muted-foreground">
              Admin actions and content changes will be logged here.
            </p>
          ) : (
            <ul className="space-y-3">
              {recentAudit.map((entry) => (
                <li key={entry.id} className="flex items-start gap-3">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${actionTone(entry.action)}`} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">{actionLabel(entry.action)}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {entry.tableName} · {entry.actorEmail ?? "system"} · {timeAgo(entry.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel>
          <PanelHeading
            title="Role coverage"
            description="How many learners hold each role."
            action={
              <Button variant="ghost" size="sm" onClick={() => onNavigate("roles")} className="shrink-0 text-primary">
                Manage
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            }
          />
          <ul className="space-y-3">
            {ROLE_ORDER.map((role: AdminRole) => {
              const meta = ROLE_META[role];
              const Icon = meta.icon;
              const count = roleCounts[role] ?? 0;
              return (
                <li key={role} className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium text-foreground">{meta.label}</span>
                      <span className="text-xs font-semibold text-muted-foreground">{formatNumber(count)}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${Math.round((count / maxRoleCount) * 100)}%` }}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel>
          <PanelHeading
            title="Content library"
            description="What learners can study on the platform right now."
            action={
              <Button variant="ghost" size="sm" onClick={() => onNavigate("questions")} className="shrink-0 text-primary">
                Manage
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            }
          />
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {libraryItems.map((item) => (
              <div key={item.label} className="rounded-xl border border-border/70 bg-secondary/40 p-3">
                <dt className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  <item.icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.label}
                </dt>
                <dd className="mt-1.5 font-display text-xl font-bold text-foreground">{formatNumber(item.value)}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>
    </div>
  );
}
