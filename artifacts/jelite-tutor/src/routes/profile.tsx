import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  Building2,
  Cake,
  Check,
  Copy,
  GraduationCap,
  Loader2,
  MapPin,
  Phone,
  Save,
  Star,
  Target,
  User as UserIcon,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/profile")({
  component: () => (
    <RequireAuth>
      <ProfilePage />
    </RequireAuth>
  ),
});

type ProfileRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  whatsapp: string | null;
  bio: string | null;
  country: string | null;
  state: string | null;
  target_course: string | null;
  target_school: string | null;
  date_of_birth: string | null;
  gender: string | null;
  student_code: string | null;
  daily_goal_minutes: number | null;
  plan: string | null;
  selected_exam_ids: string[] | null;
  created_at: string;
};

type AttemptRow = {
  id: string;
  score: number;
  correct_count: number;
  total_questions: number;
  created_at: string;
  exams: { name: string } | null;
  subjects: { name: string } | null;
};

type BadgeRow = { id: string; badge_name: string; badge_icon: string | null; awarded_at: string };
type ExamOption = { id: string; name: string };

type ProfileTab = "about" | "activity" | "edit";

const tabClass =
  "rounded-none border-b-2 border-transparent px-0 pb-3 pt-1 text-sm font-semibold text-muted-foreground shadow-none hover:text-foreground data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none";

function formatDateOnly(value: string | null) {
  if (!value) return "Not specified";
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);
  if (Number.isNaN(date.getTime())) return "Not specified";
  return date.toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" });
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof UserRound;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-card text-primary shadow-sm ring-1 ring-border">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-0.5 break-words text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
}

function ActivityTile({ value, label, className }: { value: number; label: string; className: string }) {
  return (
    <div className={cn("rounded-2xl px-3 py-4 text-center", className)}>
      <p className="font-display text-xl font-extrabold text-foreground">{value}</p>
      <p className="mt-1 text-xs font-medium leading-snug opacity-80">{label}</p>
    </div>
  );
}

function ProfilePage() {
  const { user, refresh } = useAuth();
  const userId = user?.id;
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [p, setP] = useState<ProfileRow | null>(null);
  const [tab, setTab] = useState<ProfileTab>("about");

  const [attempts, setAttempts] = useState<AttemptRow[]>([]);
  const [bookmarkCount, setBookmarkCount] = useState(0);
  const [totalPoints, setTotalPoints] = useState(0);
  const [threadCount, setThreadCount] = useState(0);
  const [badges, setBadges] = useState<BadgeRow[]>([]);
  const [exams, setExams] = useState<ExamOption[]>([]);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    setLoading(true);
    setLoadError(false);
    (async () => {
      try {
        const [profileRes, attemptsRes, bookmarksRes, pointsRes, badgesRes, threadsRes, examsRes] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
          supabase
            .from("attempts")
            .select("id, score, correct_count, total_questions, created_at, exams(name), subjects(name)")
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .limit(50),
          supabase.from("bookmarks").select("id", { count: "exact", head: true }).eq("user_id", userId),
          supabase.from("user_points").select("points").eq("user_id", userId),
          supabase
            .from("user_badges")
            .select("id, badge_name, badge_icon, awarded_at")
            .eq("user_id", userId)
            .order("awarded_at", { ascending: false }),
          supabase.from("forum_threads").select("id", { count: "exact", head: true }).eq("author_id", userId),
          supabase.from("exams").select("id, name").order("name"),
        ]);
        if (cancelled) return;
        if (profileRes.error) {
          setLoadError(true);
          return;
        }
        setP((profileRes.data as ProfileRow | null) ?? null);
        setAttempts((attemptsRes.data ?? []) as unknown as AttemptRow[]);
        setBookmarkCount(bookmarksRes.count ?? 0);
        setTotalPoints(((pointsRes.data ?? []) as { points: number }[]).reduce((sum, row) => sum + row.points, 0));
        setBadges((badgesRes.data ?? []) as BadgeRow[]);
        setThreadCount(threadsRes.count ?? 0);
        setExams((examsRes.data ?? []) as ExamOption[]);
      } catch {
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, reloadKey]);

  const stats = useMemo(() => {
    const testsTaken = attempts.length;
    const avgScore = testsTaken > 0 ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / testsTaken) : 0;
    const questionsAnswered = attempts.reduce((sum, a) => sum + (a.total_questions ?? 0), 0);
    const correctAnswers = attempts.reduce((sum, a) => sum + (a.correct_count ?? 0), 0);
    return { testsTaken, avgScore, questionsAnswered, correctAnswers };
  }, [attempts]);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
        <span className="sr-only">Loading your profile</span>
      </div>
    );
  }

  if (loadError || !p) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4">
        <div className="w-full rounded-3xl border border-border bg-card p-6 text-center shadow-sm">
          <h1 className="font-display text-lg font-bold text-foreground">
            {loadError ? "We couldn't load your profile" : "Profile not set up yet"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {loadError
              ? "Check your connection and try again."
              : "Your student profile hasn't been created for this account yet. Try again in a moment or contact support."}
          </p>
          <Button className="mt-4 rounded-full font-semibold" onClick={() => setReloadKey((k) => k + 1)}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  const set = <K extends keyof ProfileRow>(k: K, v: ProfileRow[K]) =>
    setP((prev) => (prev ? { ...prev, [k]: v } : prev));

  const save = async () => {
    if (!user || !p) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: p.full_name,
        avatar_url: p.avatar_url,
        whatsapp: p.whatsapp,
        bio: p.bio,
        country: p.country,
        state: p.state,
        target_course: p.target_course,
        target_school: p.target_school,
        date_of_birth: p.date_of_birth,
        gender: p.gender,
        daily_goal_minutes: p.daily_goal_minutes,
      })
      .eq("id", user.id);
    setSaving(false);
    if (error) {
      toast.error(
        /fetch/i.test(error.message)
          ? "We couldn't reach the server. Check your connection and try again."
          : "We couldn't save your profile. Please try again.",
      );
      return;
    }
    toast.success("Profile saved");
    void refresh();
  };

  const copyProfileLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/profile`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
      toast.success("Profile link copied");
    } catch {
      toast.error("Your browser blocked clipboard access.");
    }
  };

  const displayName = p.full_name?.trim() || "Student";
  const initials =
    displayName
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "S";
  const handle = (p.student_code ?? p.email ?? user?.email ?? "student").split("@")[0].toLowerCase();
  const selectedExams = exams.filter((exam) => (p.selected_exam_ids ?? []).includes(exam.id));
  const memberSince = p.created_at
    ? new Date(p.created_at).toLocaleDateString("en-NG", { month: "long", year: "numeric" })
    : "—";

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-4 sm:px-6">
      {/* Identity header */}
      <div className="rounded-3xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 font-display text-2xl font-extrabold text-primary">
              {p.avatar_url ? (
                <img src={p.avatar_url} alt="" className="size-full object-cover" />
              ) : (
                initials
              )}
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-xl font-extrabold text-foreground sm:text-2xl">{displayName}</h1>
              <p className="truncate text-sm text-muted-foreground">@{handle}</p>
              <p className="mt-1 line-clamp-2 max-w-md text-sm text-muted-foreground">
                {p.bio?.trim() || "No bio available"}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button onClick={() => setTab("edit")} className="rounded-full font-semibold">
              Edit Profile
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => void copyProfileLink()}
              aria-label="Copy profile link"
              className="rounded-full"
            >
              {copied ? (
                <Check className="size-4 text-success" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
          <span>
            <strong className="font-semibold text-foreground">{stats.testsTaken}</strong> tests taken
          </span>
          <span className="hidden h-4 w-px bg-border sm:block" aria-hidden="true" />
          <span>
            <strong className="font-semibold text-foreground">{totalPoints}</strong> points
          </span>
          <span className="hidden h-4 w-px bg-border sm:block" aria-hidden="true" />
          <span>Member since {memberSince}</span>
        </div>
      </div>

      <Tabs value={tab} onValueChange={(value) => setTab(value as ProfileTab)} className="mt-6">
        <TabsList className="flex h-auto w-full items-center justify-start gap-6 rounded-none border-b border-border bg-transparent p-0">
          <TabsTrigger value="about" className={tabClass}>
            About
          </TabsTrigger>
          <TabsTrigger value="activity" className={tabClass}>
            Activity
          </TabsTrigger>
          <TabsTrigger value="edit" className={tabClass}>
            Edit Profile
          </TabsTrigger>
        </TabsList>

        {/* ABOUT */}
        <TabsContent value="about" className="mt-5 space-y-4">
          <section className="rounded-3xl border border-border bg-card p-5">
            <h2 className="font-display text-base font-bold text-foreground">Bio</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {p.bio?.trim() || "Not specified"}
            </p>
          </section>

          <section className="rounded-3xl border border-border bg-card p-5">
            <h2 className="font-display text-base font-bold text-foreground">Schooling Information</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-card text-primary shadow-sm ring-1 ring-border">
                  <GraduationCap className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Target school</p>
                  <p className="mt-0.5 break-words text-sm font-medium text-foreground">
                    {p.target_school?.trim() || "Not specified"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-card text-primary shadow-sm ring-1 ring-border">
                  <Target className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Target course</p>
                  <p className="mt-0.5 break-words text-sm font-medium text-foreground">
                    {p.target_course?.trim() || "Not specified"}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card p-5">
            <h2 className="font-display text-base font-bold text-foreground">Personal Information</h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <InfoRow
                icon={UserRound}
                label="Gender"
                value={p.gender ? p.gender[0].toUpperCase() + p.gender.slice(1) : "Not specified"}
              />
              <InfoRow icon={Cake} label="Date of birth" value={formatDateOnly(p.date_of_birth)} />
              <InfoRow icon={MapPin} label="Country" value={p.country?.trim() || "Not specified"} />
              <InfoRow icon={Building2} label="State / Region" value={p.state?.trim() || "Not specified"} />
              <InfoRow icon={Phone} label="WhatsApp" value={p.whatsapp?.trim() || "Not specified"} />
              <InfoRow
                icon={UserIcon}
                label="Account"
                value={p.plan === "premium" ? "Jelite Premium" : "Free plan"}
              />
            </div>

            {selectedExams.length > 0 ? (
              <div className="mt-5 border-t border-border pt-4">
                <p className="text-xs text-muted-foreground">Preparing for</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedExams.map((exam) => (
                    <span
                      key={exam.id}
                      className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary"
                    >
                      {exam.name}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          <section>
            <h2 className="mb-3 font-display text-base font-bold text-foreground">Activities</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <ActivityTile value={stats.testsTaken} label="Completed Exams" className="bg-primary/10 text-primary" />
              <ActivityTile
                value={stats.questionsAnswered}
                label="Questions Answered"
                className="bg-secondary text-secondary-foreground"
              />
              <ActivityTile
                value={stats.correctAnswers}
                label="Correct Answers"
                className="bg-warning/20 text-warning-foreground"
              />
              <ActivityTile value={bookmarkCount} label="Bookmarks Saved" className="bg-accent text-accent-foreground" />
              <ActivityTile value={threadCount} label="Discussions Started" className="bg-primary/5 text-primary" />
              <ActivityTile value={badges.length} label="Badges Earned" className="bg-secondary text-secondary-foreground" />
            </div>
          </section>
        </TabsContent>

        {/* ACTIVITY */}
        <TabsContent value="activity" className="mt-5 space-y-4">
          <section className="rounded-3xl border border-border bg-card p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-display text-base font-bold text-foreground">Recent tests</h2>
              <Link to="/exams" className="text-xs font-semibold text-primary hover:underline">
                Take a test
              </Link>
            </div>
            {attempts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border px-4 py-8 text-center">
                <p className="text-sm text-muted-foreground">You haven&apos;t taken a test yet.</p>
                <Link to="/exams">
                  <Button size="sm" className="mt-3 rounded-full">Start your first test</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-2.5">
                {attempts.slice(0, 10).map((attempt) => (
                  <div
                    key={attempt.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-secondary p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {attempt.subjects?.name ?? attempt.exams?.name ?? "Mixed"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {attempt.correct_count}/{attempt.total_questions} correct ·{" "}
                        {new Date(attempt.created_at).toLocaleDateString("en-NG", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-background px-3 py-1 text-sm font-bold text-primary">
                      {attempt.score}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-border bg-card p-5">
            <h2 className="mb-4 font-display text-base font-bold text-foreground">Badges</h2>
            {badges.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No badges yet. Take tests, keep a streak and help others to earn them.
              </p>
            ) : (
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {badges.map((badge) => (
                  <li key={badge.id} className="flex items-center gap-3 rounded-2xl bg-secondary p-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-warning/25 text-warning-foreground">
                      <Star className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{badge.badge_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(badge.awarded_at).toLocaleDateString("en-NG", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </TabsContent>

        {/* EDIT */}
        <TabsContent value="edit" className="mt-5">
          <div className="space-y-6 rounded-3xl border border-border bg-card p-5 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="profile-name">Full Name</Label>
                <Input
                  id="profile-name"
                  className="mt-1.5"
                  value={p.full_name ?? ""}
                  onChange={(e) => set("full_name", e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <ImageUpload
                  label="Profile Photo"
                  value={p.avatar_url ?? ""}
                  onChange={(url) => set("avatar_url", url)}
                  previewClass="h-20 w-20 rounded-full"
                />
              </div>
              <div>
                <Label htmlFor="profile-email">Email</Label>
                <Input id="profile-email" className="mt-1.5" value={p.email ?? ""} disabled />
                <p className="mt-1 text-xs text-muted-foreground">Email is managed via account settings.</p>
              </div>
              <div>
                <Label htmlFor="profile-whatsapp" className="flex items-center gap-1.5">
                  <Phone className="size-3.5" aria-hidden="true" /> WhatsApp
                </Label>
                <Input
                  id="profile-whatsapp"
                  className="mt-1.5"
                  placeholder="+234..."
                  value={p.whatsapp ?? ""}
                  onChange={(e) => set("whatsapp", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="profile-country" className="flex items-center gap-1.5">
                  <MapPin className="size-3.5" aria-hidden="true" /> Country
                </Label>
                <Select value={p.country ?? "Nigeria"} onValueChange={(v) => set("country", v)}>
                  <SelectTrigger id="profile-country" className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      "Nigeria",
                      "Ghana",
                      "Kenya",
                      "South Africa",
                      "Cameroon",
                      "Uganda",
                      "Tanzania",
                      "Ethiopia",
                      "Rwanda",
                      "Other",
                    ].map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="profile-state">State / Region</Label>
                <Input
                  id="profile-state"
                  className="mt-1.5"
                  placeholder="e.g. Lagos"
                  value={p.state ?? ""}
                  onChange={(e) => set("state", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="profile-dob">Date of Birth</Label>
                <Input
                  id="profile-dob"
                  className="mt-1.5"
                  type="date"
                  value={p.date_of_birth ?? ""}
                  onChange={(e) => set("date_of_birth", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="profile-gender">Gender</Label>
                <Select value={p.gender ?? ""} onValueChange={(v) => set("gender", v)}>
                  <SelectTrigger id="profile-gender" className="mt-1.5">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="profile-course" className="flex items-center gap-1.5">
                  <GraduationCap className="size-3.5" aria-hidden="true" /> Target Course
                </Label>
                <Input
                  id="profile-course"
                  className="mt-1.5"
                  placeholder="e.g. Computer Science"
                  value={p.target_course ?? ""}
                  onChange={(e) => set("target_course", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="profile-school" className="flex items-center gap-1.5">
                  <GraduationCap className="size-3.5" aria-hidden="true" /> Target School
                </Label>
                <Input
                  id="profile-school"
                  className="mt-1.5"
                  placeholder="e.g. University of Lagos"
                  value={p.target_school ?? ""}
                  onChange={(e) => set("target_school", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="profile-goal">Daily Study Goal (minutes)</Label>
                <Input
                  id="profile-goal"
                  className="mt-1.5"
                  type="number"
                  min={5}
                  max={480}
                  value={p.daily_goal_minutes ?? 30}
                  onChange={(e) => set("daily_goal_minutes", Number(e.target.value))}
                />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="profile-bio">Bio</Label>
                <Textarea
                  id="profile-bio"
                  className="mt-1.5"
                  rows={3}
                  placeholder="Tell us a bit about yourself..."
                  value={p.bio ?? ""}
                  onChange={(e) => set("bio", e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Link to="/bookmarks" className="text-sm font-medium text-primary hover:underline">
                View saved bookmarks
              </Link>
              <Button onClick={() => void save()} disabled={saving} className="gap-2 rounded-full">
                {saving ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="size-4" aria-hidden="true" />
                )}
                Save Changes
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
