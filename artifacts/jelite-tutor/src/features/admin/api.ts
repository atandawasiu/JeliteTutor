import {
  eachDayOfInterval,
  format,
  startOfDay,
  startOfWeek,
  subDays,
  subWeeks,
} from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import type {
  AccountStatus,
  AdminAnalytics,
  AdminOverview,
  AdminProfilePatch,
  AdminRole,
  AdminSignup,
  AdminUser,
  AuditEntry,
  DailyPoint,
  UserActivitySummary,
  UserPlan,
  WeeklyAttemptPoint,
} from "./types";

type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"];
type AuditInsert = Database["public"]["Tables"]["audit_logs"]["Insert"];

/** Raw shape of a profiles row. Status columns are optional until the migration is applied. */
type ProfileRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  plan: UserPlan;
  account_status?: AccountStatus | null;
  suspended_reason?: string | null;
  suspended_at?: string | null;
  whatsapp: string | null;
  country: string | null;
  state: string | null;
  target_school: string | null;
  target_course: string | null;
  daily_goal_minutes: number | null;
  onboarded: boolean;
  student_code: string | null;
  created_at: string;
  updated_at: string;
};

export class SchemaUpgradeRequiredError extends Error {
  constructor() {
    super("Account status columns are not in the database yet.");
    this.name = "SchemaUpgradeRequiredError";
  }
}

function isMissingColumnError(error: { message?: string; code?: string } | null): boolean {
  if (!error) return false;
  const message = error.message ?? "";
  if (error.code === "42703" || error.code === "PGRST204") return true;
  return /column/i.test(message) && /account_status|suspended_at|suspended_reason/i.test(message);
}

function buildDailySeries(timestamps: (string | null)[], days: number): DailyPoint[] {
  const end = startOfDay(new Date());
  const start = subDays(end, days - 1);
  const buckets = new Map<string, number>();
  for (const iso of timestamps) {
    if (!iso) continue;
    const key = format(new Date(iso), "yyyy-MM-dd");
    buckets.set(key, (buckets.get(key) ?? 0) + 1);
  }
  return eachDayOfInterval({ start, end }).map((day) => {
    const key = format(day, "yyyy-MM-dd");
    return { date: key, label: format(day, "d MMM"), count: buckets.get(key) ?? 0 };
  });
}

function sumLast(series: DailyPoint[], days: number): number {
  return series.slice(-days).reduce((total, point) => total + point.count, 0);
}

function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round(values.reduce((total, value) => total + value, 0) / values.length);
}

function profileStatus(row: ProfileRow): AccountStatus {
  return row.account_status === "suspended" ? "suspended" : "active";
}

function toAdminSignup(row: ProfileRow): AdminSignup {
  return {
    id: row.id,
    fullName: row.full_name ?? "",
    email: row.email ?? "",
    plan: row.plan,
    status: profileStatus(row),
    createdAt: row.created_at,
  };
}

export async function fetchAdminUsers(): Promise<AdminUser[]> {
  const since = subDays(new Date(), 90).toISOString();
  const [profilesRes, rolesRes, attemptsRes] = await Promise.all([
    supabase.from("profiles").select("*").order("created_at", { ascending: false }),
    supabase.from("user_roles").select("user_id, role"),
    supabase.from("attempts").select("user_id, score, completed, created_at").gte("created_at", since),
  ]);

  if (profilesRes.error) throw new Error(profilesRes.error.message);
  if (rolesRes.error) console.warn("[admin] user_roles could not be read:", rolesRes.error.message);
  if (attemptsRes.error) console.warn("[admin] attempts could not be read:", attemptsRes.error.message);

  const rolesByUser = new Map<string, AdminRole[]>();
  for (const row of rolesRes.data ?? []) {
    if (!row.user_id) continue;
    const list = rolesByUser.get(row.user_id) ?? [];
    list.push(row.role as AdminRole);
    rolesByUser.set(row.user_id, list);
  }

  const attemptStats = new Map<string, { total: number; completed: number; scores: number[]; last: string | null }>();
  for (const row of attemptsRes.data ?? []) {
    const stat = attemptStats.get(row.user_id) ?? { total: 0, completed: 0, scores: [], last: null };
    stat.total += 1;
    if (row.completed) stat.completed += 1;
    if (typeof row.score === "number") stat.scores.push(row.score);
    if (row.created_at && (!stat.last || row.created_at > stat.last)) stat.last = row.created_at;
    attemptStats.set(row.user_id, stat);
  }

  return (profilesRes.data ?? []).map((raw) => {
    const row = raw as ProfileRow;
    const stats = attemptStats.get(row.id);
    return {
      id: row.id,
      fullName: row.full_name ?? "",
      email: row.email ?? "",
      plan: row.plan,
      roles: rolesByUser.get(row.id) ?? [],
      status: profileStatus(row),
      suspendedReason: row.suspended_reason ?? null,
      suspendedAt: row.suspended_at ?? null,
      whatsapp: row.whatsapp,
      country: row.country,
      state: row.state,
      targetSchool: row.target_school,
      targetCourse: row.target_course,
      dailyGoalMinutes: row.daily_goal_minutes,
      onboarded: row.onboarded,
      studentCode: row.student_code,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      attempts: stats?.total ?? 0,
      completedAttempts: stats?.completed ?? 0,
      averageScore: stats ? average(stats.scores) : null,
      lastAttemptAt: stats?.last ?? null,
    } satisfies AdminUser;
  });
}

const PROFILE_TEXT_FIELDS = [
  "full_name",
  "email",
  "whatsapp",
  "country",
  "state",
  "target_school",
  "target_course",
] as const;

export async function updateAdminUser(userId: string, patch: AdminProfilePatch): Promise<void> {
  const clean: AdminProfilePatch = { ...patch };
  for (const field of PROFILE_TEXT_FIELDS) {
    const value = clean[field];
    if (typeof value === "string") clean[field] = value.trim() || null;
  }
  const { error } = await supabase
    .from("profiles")
    .update({ ...(clean as ProfileUpdate), updated_at: new Date().toISOString() })
    .eq("id", userId);
  if (error) throw new Error(error.message);
}

export async function setAdminUserRoles(
  userId: string,
  currentRoles: AdminRole[],
  nextRoles: AdminRole[],
): Promise<void> {
  const toAdd = nextRoles.filter((role) => !currentRoles.includes(role));
  const toRemove = currentRoles.filter((role) => !nextRoles.includes(role));

  if (toRemove.length > 0) {
    const { error } = await supabase
      .from("user_roles")
      .delete()
      .eq("user_id", userId)
      .in("role", toRemove);
    if (error) throw new Error(error.message);
  }
  if (toAdd.length > 0) {
    const { error } = await supabase
      .from("user_roles")
      .insert(toAdd.map((role) => ({ user_id: userId, role })));
    if (error) throw new Error(error.message);
  }
}

export async function setAdminAccountStatus(
  userId: string,
  status: AccountStatus,
  reason?: string,
): Promise<void> {
  const payload =
    status === "suspended"
      ? {
          account_status: "suspended",
          suspended_at: new Date().toISOString(),
          suspended_reason: reason?.trim() || null,
        }
      : { account_status: "active", suspended_at: null, suspended_reason: null };

  const { error } = await supabase
    .from("profiles")
    .update(payload as unknown as ProfileUpdate)
    .eq("id", userId);
  if (error) {
    if (isMissingColumnError(error)) throw new SchemaUpgradeRequiredError();
    throw new Error(error.message);
  }
}

export async function checkAccountStatusSupport(): Promise<boolean> {
  const { error } = await supabase.from("profiles").select("account_status").limit(1);
  if (!error) return true;
  if (isMissingColumnError(error)) return false;
  throw new Error(error.message);
}

export async function sendAdminPasswordReset(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (error) throw new Error(error.message);
}

/** Best-effort audit entry. Trigger-written logs already cover table changes; this records admin intents. */
export async function logAdminAction(
  actor: { id: string; email: string | null },
  action: string,
  tableName: string,
  rowId: string | null,
  details?: Record<string, unknown>,
): Promise<void> {
  const { error } = await supabase.from("audit_logs").insert({
    actor_id: actor.id,
    actor_email: actor.email,
    action,
    table_name: tableName,
    row_id: rowId,
    after_data: (details ?? null) as AuditInsert["after_data"],
  });
  if (error) console.warn("[admin] audit trail insert skipped:", error.message);
}

export async function fetchAdminOverview(): Promise<AdminOverview> {
  const now = new Date();
  const since90 = subDays(now, 90).toISOString();
  const since30 = subDays(now, 30).toISOString();
  const since14 = subDays(now, 14).toISOString();
  const since7 = subDays(now, 7).toISOString();

  const countRows = (table: "profiles" | "attempts" | "questions" | "exams" | "schools" | "blog_posts" | "newsletter_subscribers") =>
    supabase.from(table).select("*", { count: "exact", head: true });

  const counts = await Promise.all([
    countRows("profiles"),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("plan", "premium"),
    countRows("attempts"),
    countRows("questions"),
    countRows("exams"),
    countRows("schools"),
    countRows("blog_posts"),
    countRows("newsletter_subscribers"),
  ]);
  const failed = counts.find((result) => result.error);
  if (failed?.error) throw new Error(failed.error.message);
  const [usersCount, premiumCount, attemptsCount, questionsCount, examsCount, schoolsCount, postsCount, subscribersCount] =
    counts.map((result) => result.count ?? 0);

  const [signupRows, recentProfiles, attemptRows, recentAuditRows, roleRows, activeRows] = await Promise.all([
    supabase.from("profiles").select("created_at").gte("created_at", since90),
    supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(6),
    supabase.from("attempts").select("created_at").gte("created_at", since14),
    supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(6),
    supabase.from("user_roles").select("role"),
    supabase.from("attempts").select("user_id").gte("created_at", since7),
  ]);

  const signupSeries = buildDailySeries((signupRows.data ?? []).map((row) => row.created_at), 90);
  const attemptSeries = buildDailySeries((attemptRows.data ?? []).map((row) => row.created_at), 14);

  const roleCounts: Partial<Record<AdminRole, number>> = {};
  for (const row of roleRows.data ?? []) {
    const role = row.role as AdminRole;
    roleCounts[role] = (roleCounts[role] ?? 0) + 1;
  }

  const recentSignups = (recentProfiles.data ?? []).map((raw) => toAdminSignup(raw as ProfileRow));
  const recentAudit: AuditEntry[] = (recentAuditRows.data ?? []).map((row) => ({
    id: row.id,
    action: row.action,
    tableName: row.table_name,
    rowId: row.row_id,
    actorEmail: row.actor_email,
    createdAt: row.created_at,
  }));

  return {
    totals: {
      users: usersCount,
      premium: premiumCount,
      attempts: attemptsCount,
      questions: questionsCount,
      exams: examsCount,
      schools: schoolsCount,
      posts: postsCount,
      subscribers: subscribersCount,
      newLast7Days: sumLast(signupSeries, 7),
      newLast30Days: signupSeries.slice(-30).reduce((total, point) => total + point.count, 0),
      activeLearners7Days: new Set((activeRows.data ?? []).map((row) => row.user_id)).size,
    },
    signupSeries,
    attemptSeries,
    roleCounts,
    recentSignups,
    recentAudit,
  };
}

function buildWeeklyAttempts(
  rows: { created_at: string; completed: boolean; score: number }[],
): WeeklyAttemptPoint[] {
  const thisWeekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const firstWeekStart = subWeeks(thisWeekStart, 12);
  const buckets = new Map<string, { attempts: number; scores: number[] }>();

  for (const row of rows) {
    const weekStart = format(startOfWeek(new Date(row.created_at), { weekStartsOn: 1 }), "yyyy-MM-dd");
    const bucket = buckets.get(weekStart) ?? { attempts: 0, scores: [] };
    bucket.attempts += 1;
    if (typeof row.score === "number") bucket.scores.push(row.score);
    buckets.set(weekStart, bucket);
  }

  const points: WeeklyAttemptPoint[] = [];
  for (let index = 0; index < 13; index += 1) {
    const weekDate = subWeeks(firstWeekStart, -index);
    const key = format(weekDate, "yyyy-MM-dd");
    const bucket = buckets.get(key);
    points.push({
      weekStart: key,
      label: format(weekDate, "d MMM"),
      attempts: bucket?.attempts ?? 0,
      averageScore: bucket ? average(bucket.scores) : null,
    });
  }
  return points;
}

export async function fetchAdminAnalytics(): Promise<AdminAnalytics> {
  const now = new Date();
  const since90 = subDays(now, 90).toISOString();
  const since30 = subDays(now, 30).toISOString();
  const since7 = subDays(now, 7).toISOString();

  const [signupRows, attemptRows, subjectRows] = await Promise.all([
    supabase.from("profiles").select("created_at").gte("created_at", since90),
    supabase.from("attempts").select("created_at, user_id, subject_id, completed, score").gte("created_at", since90),
    supabase.from("subjects").select("id, name"),
  ]);
  if (signupRows.error) throw new Error(signupRows.error.message);
  if (attemptRows.error) throw new Error(attemptRows.error.message);
  if (subjectRows.error) throw new Error(subjectRows.error.message);

  const attempts = (attemptRows.data ?? []).map((row) => ({
    created_at: row.created_at,
    user_id: row.user_id,
    subject_id: row.subject_id,
    completed: row.completed,
    score: row.score,
  }));

  const subjectNames = new Map((subjectRows.data ?? []).map((subject) => [subject.id, subject.name]));
  const subjectCounts = new Map<string, number>();
  for (const attempt of attempts) {
    const key = attempt.subject_id ?? "mixed";
    subjectCounts.set(key, (subjectCounts.get(key) ?? 0) + 1);
  }
  const totalSubjectAttempts = attempts.length || 1;
  const topSubjects = [...subjectCounts.entries()]
    .map(([id, count]) => ({
      id,
      name: id === "mixed" ? "Mixed practice" : subjectNames.get(id) ?? "Unknown subject",
      attempts: count,
      share: Math.round((count / totalSubjectAttempts) * 100),
    }))
    .sort((a, b) => b.attempts - a.attempts)
    .slice(0, 6);

  const completed = attempts.filter((attempt) => attempt.completed).length;

  return {
    signupSeries: buildDailySeries((signupRows.data ?? []).map((row) => row.created_at), 90),
    weeklyAttempts: buildWeeklyAttempts(attempts),
    topSubjects,
    completionRate: attempts.length > 0 ? Math.round((completed / attempts.length) * 100) : null,
    averageScore: average(attempts.map((attempt) => attempt.score)),
    activeLearners7Days: new Set(attempts.filter((a) => a.created_at >= since7).map((a) => a.user_id)).size,
    activeLearners30Days: new Set(attempts.filter((a) => a.created_at >= since30).map((a) => a.user_id)).size,
  };
}

export async function fetchUserActivity(userId: string): Promise<UserActivitySummary> {
  const since90 = subDays(new Date(), 90).toISOString();
  const [attemptsRes, pointsRes, badgesRes] = await Promise.all([
    supabase.from("attempts").select("score, completed, created_at").eq("user_id", userId).gte("created_at", since90),
    supabase.from("user_points").select("points").eq("user_id", userId),
    supabase.from("user_badges").select("id, badge_name").eq("user_id", userId),
  ]);
  if (attemptsRes.error) throw new Error(attemptsRes.error.message);

  const attempts = attemptsRes.data ?? [];
  const completed = attempts.filter((attempt) => attempt.completed).length;
  const scores = attempts.map((attempt) => attempt.score).filter((score): score is number => typeof score === "number");
  const lastAttemptAt = attempts.reduce<string | null>(
    (latest, attempt) => (!latest || attempt.created_at > latest ? attempt.created_at : latest),
    null,
  );
  const points = pointsRes.error
    ? null
    : (pointsRes.data ?? []).reduce((total, row) => total + (row.points ?? 0), 0);

  return {
    attempts: attempts.length,
    completed,
    averageScore: average(scores),
    lastAttemptAt,
    points,
    badges: badgesRes.error ? 0 : (badgesRes.data ?? []).length,
  };
}
