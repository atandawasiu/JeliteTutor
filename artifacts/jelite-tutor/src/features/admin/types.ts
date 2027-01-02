export type AdminRole =
  | "admin"
  | "contributor"
  | "student"
  | "agent"
  | "cbt_centre"
  | "edu_consultant";

export type UserPlan = "free" | "premium";

export type AccountStatus = "active" | "suspended";

export type AdminUser = {
  id: string;
  fullName: string;
  email: string;
  plan: UserPlan;
  roles: AdminRole[];
  status: AccountStatus;
  suspendedReason: string | null;
  suspendedAt: string | null;
  whatsapp: string | null;
  country: string | null;
  state: string | null;
  targetSchool: string | null;
  targetCourse: string | null;
  dailyGoalMinutes: number | null;
  onboarded: boolean;
  studentCode: string | null;
  createdAt: string;
  updatedAt: string;
  attempts: number;
  completedAttempts: number;
  averageScore: number | null;
  lastAttemptAt: string | null;
};

export type AdminProfilePatch = Partial<{
  full_name: string | null;
  email: string | null;
  whatsapp: string | null;
  country: string | null;
  state: string | null;
  target_school: string | null;
  target_course: string | null;
  daily_goal_minutes: number | null;
  plan: UserPlan;
  onboarded: boolean;
}>;

export type DailyPoint = {
  date: string;
  label: string;
  count: number;
};

export type AdminSignup = {
  id: string;
  fullName: string;
  email: string;
  plan: UserPlan;
  status: AccountStatus;
  createdAt: string;
};

export type AuditEntry = {
  id: string;
  action: string;
  tableName: string;
  rowId: string | null;
  actorEmail: string | null;
  createdAt: string;
};

export type AdminOverview = {
  totals: {
    users: number;
    premium: number;
    attempts: number;
    questions: number;
    exams: number;
    schools: number;
    posts: number;
    subscribers: number;
    newLast7Days: number;
    newLast30Days: number;
    activeLearners7Days: number;
  };
  signupSeries: DailyPoint[];
  attemptSeries: DailyPoint[];
  roleCounts: Partial<Record<AdminRole, number>>;
  recentSignups: AdminSignup[];
  recentAudit: AuditEntry[];
};

export type WeeklyAttemptPoint = {
  weekStart: string;
  label: string;
  attempts: number;
  averageScore: number | null;
};

export type SubjectShare = {
  id: string;
  name: string;
  attempts: number;
  share: number;
};

export type AdminAnalytics = {
  signupSeries: DailyPoint[];
  weeklyAttempts: WeeklyAttemptPoint[];
  topSubjects: SubjectShare[];
  completionRate: number | null;
  averageScore: number | null;
  activeLearners7Days: number;
  activeLearners30Days: number;
};

export type UserActivitySummary = {
  attempts: number;
  completed: number;
  averageScore: number | null;
  lastAttemptAt: string | null;
  points: number | null;
  badges: number;
};

export type AdminNavGroup = {
  id: string;
  label: string;
  items: { id: string; label: string; description: string; icon: import("lucide-react").LucideIcon }[];
};
