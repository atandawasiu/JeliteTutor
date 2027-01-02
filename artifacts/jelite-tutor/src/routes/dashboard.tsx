import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  BookOpen,
  Check,
  ChevronRight,
  Copy,
  Flame,
  Loader2,
  Package,
  Settings2,
  Target,
  User,
} from "lucide-react";
import {
  Line,
  LineChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { RequireAuth } from "@/components/RequireAuth";
import { AIChatWidget } from "@/components/AIChatWidget";
import { MemberAreaBar } from "@/components/member/MemberAreaBar";
import { MemberStatCard } from "@/components/member/MemberStatCard";
import { TakeATest } from "@/components/member/TakeATest";
import { FeedPanel } from "@/components/member/FeedPanel";
import { LatestNews } from "@/components/member/LatestNews";
import {
  OrdersDialog,
  PerformanceDialog,
  PointsDialog,
  WalletDialog,
} from "@/components/member/DashboardDialogs";

type Attempt = {
  id: string;
  score: number;
  correct_count: number;
  total_questions: number;
  time_taken_seconds: number;
  created_at: string;
  exams: { name: string } | null;
  subjects: { name: string } | null;
};

type PointEntry = { id: string; points: number; reason: string; created_at: string };

export const Route = createFileRoute("/dashboard")({
  component: () => (
    <RequireAuth>
      <DashboardPage />
    </RequireAuth>
  ),
});

function UserProfileCard() {
  const { user, profile } = useAuth();
  const [copied, setCopied] = useState(false);

  const copyId = () => {
    if (!user) return;
    navigator.clipboard.writeText(user.id).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (!user) return null;

  const plan = profile?.plan ?? "free";

  return (
    <div className="rounded-3xl border border-border bg-card p-5">
      <div className="mb-3 flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-full bg-gradient-hero font-display text-sm font-bold text-primary-foreground">
          {(profile?.full_name ?? user.email ?? "?")[0].toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{profile?.full_name ?? "Student"}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
      </div>
      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <User className="size-3.5" aria-hidden="true" />
            <span className="font-medium">User ID</span>
          </div>
          <button
            onClick={copyId}
            className="flex items-center gap-1 font-mono text-muted-foreground transition-colors hover:text-primary"
            aria-label="Copy your user ID"
          >
            {copied ? (
              <Check className="size-3 text-success" aria-hidden="true" />
            ) : (
              <Copy className="size-3" aria-hidden="true" />
            )}
            <span className="text-[11px]">{user.id.slice(0, 12)}…</span>
          </button>
        </div>
        <div className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2">
          <span className="font-medium text-muted-foreground">Plan</span>
          <span className={`font-semibold capitalize ${plan === "premium" ? "text-primary" : "text-muted-foreground"}`}>
            {plan}
          </span>
        </div>
        {(profile as { target_exam?: string } | null)?.target_exam ? (
          <div className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2">
            <span className="font-medium text-muted-foreground">Target Exam</span>
            <span className="font-medium">{(profile as { target_exam?: string } | null)?.target_exam}</span>
          </div>
        ) : null}
        {user.created_at ? (
          <div className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2">
            <span className="font-medium text-muted-foreground">Member since</span>
            <span>
              {new Date(user.created_at).toLocaleDateString("en-NG", { year: "numeric", month: "short" })}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function DashboardPage() {
  const { profile, user } = useAuth();
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [points, setPoints] = useState<PointEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const [pointsOpen, setPointsOpen] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);
  const [performanceOpen, setPerformanceOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [attemptsRes, pointsRes] = await Promise.all([
        supabase
          .from("attempts")
          .select(
            "id, score, correct_count, total_questions, time_taken_seconds, created_at, exams(name), subjects(name)",
          )
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("user_points")
          .select("id, points, reason, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(100),
      ]);
      setAttempts((attemptsRes.data ?? []) as unknown as Attempt[]);
      setPoints((pointsRes.data ?? []) as PointEntry[]);
      setLoading(false);
    })();
  }, [user]);

  const plan = (profile?.plan ?? "free") as "free" | "premium";

  const weekAgo = useMemo(() => new Date(Date.now() - 7 * 86400_000).toISOString(), []);

  const totalTests = attempts.length;
  const avgScore = totalTests > 0 ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / totalTests) : 0;
  const bestScore = totalTests > 0 ? Math.max(...attempts.map((a) => a.score)) : 0;
  const recent = attempts.slice(0, 6);

  const weeklyPoints = points
    .filter((entry) => entry.created_at >= weekAgo)
    .reduce((sum, entry) => sum + entry.points, 0);
  const allTimePoints = points.reduce((sum, entry) => sum + entry.points, 0);
  const weeklyTests = attempts.filter((attempt) => attempt.created_at >= weekAgo).length;

  // Performance by subject (weak areas)
  const subjectStats: Record<string, { total: number; sum: number }> = {};
  attempts.forEach((a) => {
    const name = a.subjects?.name ?? "Unknown";
    if (!subjectStats[name]) subjectStats[name] = { total: 0, sum: 0 };
    subjectStats[name].total++;
    subjectStats[name].sum += a.score;
  });
  const weakSubjects = Object.entries(subjectStats)
    .map(([name, s]) => ({ name, score: Math.round(s.sum / s.total) }))
    .sort((a, b) => a.score - b.score)
    .slice(0, 4);

  const chartData = [...attempts]
    .reverse()
    .slice(-10)
    .map((a, i) => ({ name: `T${i + 1}`, score: a.score }));

  // Streak: consecutive days with at least one attempt, ending today or yesterday
  const streak = useMemo(() => {
    if (attempts.length === 0) return 0;
    const days = new Set(attempts.map((a) => new Date(a.created_at).toDateString()));
    let count = 0;
    const cursor = new Date();
    if (!days.has(cursor.toDateString())) cursor.setDate(cursor.getDate() - 1);
    while (days.has(cursor.toDateString())) {
      count++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }, [attempts]);

  // Today's progress vs daily goal
  const todayMinutes = useMemo(() => {
    const today = new Date().toDateString();
    const seconds = attempts
      .filter((a) => new Date(a.created_at).toDateString() === today)
      .reduce((s, a) => s + a.time_taken_seconds, 0);
    return Math.round(seconds / 60);
  }, [attempts]);
  const goalMinutes = (profile as { daily_goal_minutes?: number } | null)?.daily_goal_minutes ?? 30;
  const goalPct = Math.min(100, Math.round((todayMinutes / goalMinutes) * 100));

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" aria-hidden="true" />
        <span className="sr-only">Loading your dashboard</span>
      </div>
    );
  }

  const firstName = profile?.full_name?.trim().split(/\s+/)[0];
  const pillButton = "h-9 rounded-full border-border/80 bg-background px-4 text-sm font-semibold text-foreground hover:bg-background/70";

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-4 sm:px-6 lg:px-8">
      <MemberAreaBar />

      <div className="mb-6">
        <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Welcome back{firstName ? `, ${firstName}` : ""}. Here&apos;s your preparation overview.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <MemberStatCard
          tone="primary"
          label="Weekly Jelite Points"
          value={weeklyPoints}
          caption={`${weeklyTests} CBT challenge${weeklyTests === 1 ? "" : "s"} taken this week`}
          action={
            <Button variant="outline" className={pillButton} onClick={() => setPointsOpen(true)}>
              More info
            </Button>
          }
        />
        <MemberStatCard
          tone="secondary"
          label="Wallet Balance"
          value="₦0"
          caption={plan === "premium" ? "Premium plan active" : "Free plan · upgrade anytime"}
          action={
            <Button variant="outline" className={pillButton} onClick={() => setWalletOpen(true)}>
              View transactions
            </Button>
          }
        />
        <MemberStatCard
          tone="warning"
          label="Total Average Performance"
          value={`${avgScore}%`}
          caption={`From ${totalTests} test${totalTests === 1 ? "" : "s"} taken`}
          action={
            <Button variant="outline" className={pillButton} onClick={() => setPerformanceOpen(true)}>
              More info
            </Button>
          }
        />
      </div>

      <section className="mt-8" aria-labelledby="pending-orders-heading">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="pending-orders-heading" className="font-display text-lg font-bold text-foreground">
            Pending Orders
          </h2>
          <Button
            variant="outline"
            onClick={() => setOrdersOpen(true)}
            className="h-10 rounded-full border-border px-5 font-semibold text-primary hover:bg-secondary hover:text-primary"
          >
            View All
          </Button>
        </div>

        <div className="rounded-3xl border border-border bg-card p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                <Package className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-sm font-bold text-foreground">No pending orders</p>
                <p className="mt-1 max-w-xl text-sm text-muted-foreground">
                  {plan === "premium"
                    ? "Your plan is active. New purchases will appear here while they process."
                    : "You're on the Free plan. Upgrade to Jelite Premium for unlimited questions, AI explanations and full CBT mocks."}
                </p>
              </div>
            </div>
            <Button asChild variant="outline" className="shrink-0 rounded-full border-border font-semibold">
              <Link to="/pricing">See plans</Link>
            </Button>
          </div>
        </div>
      </section>

      <TakeATest />

      <FeedPanel />

      <LatestNews />

      <section className="mt-10" id="performance" aria-labelledby="performance-heading">
        <h2 id="performance-heading" className="mb-3 font-display text-lg font-bold text-foreground">
          Performance
        </h2>

        <div className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-3xl border border-border bg-card p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-bold text-foreground">Today&apos;s goal</h3>
                  <p className="text-xs text-muted-foreground">
                    {todayMinutes} of {goalMinutes} min studied
                  </p>
                </div>
                <span className="font-display text-sm font-bold text-primary">{goalPct}%</span>
              </div>
              <Progress value={goalPct} className="mt-3" />
            </div>

            {chartData.length > 1 ? (
              <div className="rounded-3xl border border-border bg-card p-5">
                <h3 className="mb-4 font-display text-base font-bold text-foreground">Score trend</h3>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} />
                      <YAxis domain={[0, 100]} stroke="var(--muted-foreground)" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          background: "var(--card)",
                          border: "1px solid var(--border)",
                          borderRadius: 12,
                          color: "var(--card-foreground)",
                        }}
                      />
                      <Line type="monotone" dataKey="score" stroke="var(--primary)" strokeWidth={3} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : null}

            <div className="rounded-3xl border border-border bg-card p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="font-display text-base font-bold text-foreground">Recent tests</h3>
                <Link
                  to="/exams"
                  className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  Take new test <ChevronRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
              {recent.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  <p>No tests taken yet.</p>
                  <Link to="/exams">
                    <Button size="sm" className="mt-3 rounded-full">Start your first test</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {recent.map((t) => (
                    <div key={t.id} className="flex items-center justify-between gap-3 rounded-2xl bg-secondary p-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex size-8 flex-none items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                          {t.exams?.name?.split(" ")[0]?.slice(0, 4) ?? "?"}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{t.subjects?.name ?? "Mixed"}</p>
                          <p className="text-xs text-muted-foreground">{new Date(t.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex flex-none items-center gap-3">
                        <div className="h-2 w-16 overflow-hidden rounded-full bg-background">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${t.score}%` }} />
                        </div>
                        <span className="w-12 text-right text-sm font-semibold">{t.score}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl border border-border bg-card p-5">
              <h3 className="mb-3 font-display text-base font-bold text-foreground">Focus areas</h3>
              {weakSubjects.length === 0 ? (
                <p className="text-xs text-muted-foreground">Take tests to see your weak subjects.</p>
              ) : (
                <div className="space-y-3">
                  {weakSubjects.map((s) => (
                    <div key={s.name} className="flex items-center justify-between gap-3">
                      <span className="truncate text-sm">{s.name}</span>
                      <span
                        className={`text-xs font-semibold ${
                          s.score < 50 ? "text-destructive" : s.score < 70 ? "text-warning-foreground" : "text-success"
                        }`}
                      >
                        {s.score}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-3xl border border-border bg-card p-5">
              <h3 className="mb-3 font-display text-base font-bold text-foreground">Quick start</h3>
              <div className="space-y-2">
                <Link to="/practice" className="block">
                  <Button variant="outline" className="w-full justify-start gap-2 rounded-xl text-sm">
                    <Settings2 className="size-4" aria-hidden="true" /> Custom practice
                  </Button>
                </Link>
                <Link to="/exams" className="block">
                  <Button variant="outline" className="w-full justify-start gap-2 rounded-xl text-sm">
                    <BookOpen className="size-4" aria-hidden="true" /> Browse exams
                  </Button>
                </Link>
                <Link to="/bookmarks" className="block">
                  <Button variant="outline" className="w-full justify-start gap-2 rounded-xl text-sm">
                    <Bookmark className="size-4" aria-hidden="true" /> Bookmarks
                  </Button>
                </Link>
                <Link to="/tools" className="block">
                  <Button variant="outline" className="w-full justify-start gap-2 rounded-xl text-sm">
                    <Target className="size-4" aria-hidden="true" /> Score calculator
                  </Button>
                </Link>
              </div>
            </div>

            <UserProfileCard />
          </div>
        </div>
      </section>

      <PointsDialog
        open={pointsOpen}
        onOpenChange={setPointsOpen}
        weeklyPoints={weeklyPoints}
        allTimePoints={allTimePoints}
        weeklyTests={weeklyTests}
        history={points.slice(0, 10)}
      />
      <WalletDialog open={walletOpen} onOpenChange={setWalletOpen} plan={plan} />
      <PerformanceDialog
        open={performanceOpen}
        onOpenChange={setPerformanceOpen}
        avgScore={avgScore}
        bestScore={bestScore}
        totalTests={totalTests}
        streak={streak}
        weakSubjects={weakSubjects}
      />
      <OrdersDialog open={ordersOpen} onOpenChange={setOrdersOpen} />

      <AIChatWidget
        context={{
          weakSubjects: weakSubjects.map((s) => s.name),
          recentScores: recent.map((r) => ({ subject: r.subjects?.name ?? "Mixed", score: r.score })),
        }}
      />
    </div>
  );
}
