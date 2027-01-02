import { useEffect, useState } from "react";
import { Ban, Copy, Loader2, Mail, RotateCcw, Save, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/useAuth";
import { ROLE_META, ROLE_ORDER } from "../constants";
import { displayName, formatDate, formatDateTime, formatNumber, timeAgo } from "../format";
import {
  useSendPasswordReset,
  useSetUserRoles,
  useUpdateUser,
  useUserActivity,
} from "../hooks";
import type { AdminProfilePatch, AdminRole, AdminUser, UserPlan } from "../types";
import { StatusMigrationNotice } from "./AccountStatus";
import { PlanBadge, StatusBadge, UserAvatar } from "./primitives";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ProfileForm = {
  full_name: string;
  email: string;
  whatsapp: string;
  country: string;
  state: string;
  target_school: string;
  target_course: string;
  daily_goal_minutes: string;
  plan: UserPlan;
  onboarded: boolean;
};

function toForm(user: AdminUser): ProfileForm {
  return {
    full_name: user.fullName,
    email: user.email,
    whatsapp: user.whatsapp ?? "",
    country: user.country ?? "",
    state: user.state ?? "",
    target_school: user.targetSchool ?? "",
    target_course: user.targetCourse ?? "",
    daily_goal_minutes: user.dailyGoalMinutes === null ? "" : String(user.dailyGoalMinutes),
    plan: user.plan,
    onboarded: user.onboarded,
  };
}

function buildPatch(user: AdminUser, form: ProfileForm): AdminProfilePatch {
  const patch: AdminProfilePatch = {};
  const text = (value: string) => value.trim();
  if (text(form.full_name) !== user.fullName) patch.full_name = text(form.full_name);
  if (text(form.email) !== user.email) patch.email = text(form.email);
  if (text(form.whatsapp) !== (user.whatsapp ?? "")) patch.whatsapp = text(form.whatsapp);
  if (text(form.country) !== (user.country ?? "")) patch.country = text(form.country);
  if (text(form.state) !== (user.state ?? "")) patch.state = text(form.state);
  if (text(form.target_school) !== (user.targetSchool ?? "")) patch.target_school = text(form.target_school);
  if (text(form.target_course) !== (user.targetCourse ?? "")) patch.target_course = text(form.target_course);
  const goalText = form.daily_goal_minutes.trim();
  const goal = goalText === "" ? null : Number(goalText);
  if (goal !== user.dailyGoalMinutes) patch.daily_goal_minutes = goal;
  if (form.plan !== user.plan) patch.plan = form.plan;
  if (form.onboarded !== user.onboarded) patch.onboarded = form.onboarded;
  return patch;
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3 p-5">
      <div>
        <h3 className="font-display text-sm font-semibold text-foreground">{title}</h3>
        {description && <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border/70 bg-secondary/40 p-3">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-lg font-bold text-foreground">{value}</p>
    </div>
  );
}

export function UserDetailSheet({
  user,
  open,
  onOpenChange,
  statusSupported,
  adminCount,
  onRequestSuspend,
  onRequestRestore,
}: {
  user: AdminUser | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  statusSupported: boolean;
  adminCount: number;
  onRequestSuspend: (user: AdminUser) => void;
  onRequestRestore: (user: AdminUser) => void;
}) {
  const { user: currentUser } = useAuth();
  const updateUser = useUpdateUser();
  const rolesMutation = useSetUserRoles();
  const resetMutation = useSendPasswordReset();
  const activityQuery = useUserActivity(open && user ? user.id : null);

  const [form, setForm] = useState<ProfileForm | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user && open) {
      setForm(toForm(user));
      setError(null);
    }
  }, [user?.id, open]);

  if (!user || !form) return null;

  const patch = buildPatch(user, form);
  const dirty = Object.keys(patch).length > 0;

  const setField = <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
    if (error) setError(null);
  };

  const handleSave = () => {
    const email = form.email.trim();
    if (email && !EMAIL_PATTERN.test(email)) {
      setError("Enter a valid email address or leave the field empty.");
      return;
    }
    if (form.daily_goal_minutes.trim() !== "") {
      const goal = Number(form.daily_goal_minutes);
      if (!Number.isFinite(goal) || goal < 0 || goal > 1440) {
        setError("Daily goal must be a number of minutes between 0 and 1440.");
        return;
      }
    }
    updateUser.mutate({ user, patch }, { onSuccess: () => toast.success("Profile saved") });
  };

  const handleRoleToggle = (role: AdminRole, next: boolean) => {
    const nextRoles = next ? [...user.roles, role] : user.roles.filter((item) => item !== role);
    rolesMutation.mutate({ user, nextRoles, adminCount });
  };

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(user.id);
      toast.success("User ID copied");
    } catch {
      toast.error("Couldn't copy the user ID");
    }
  };

  const activity = activityQuery.data;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-xl">
        <SheetHeader className="space-y-3 border-b border-border p-5 text-left">
          <div className="flex items-start gap-3">
            <UserAvatar user={user} size="lg" />
            <div className="min-w-0 flex-1 pr-8">
              <SheetTitle className="truncate font-display text-lg font-bold text-foreground">
                {displayName(user)}
              </SheetTitle>
              <SheetDescription className="truncate text-sm text-muted-foreground">
                {user.email || "No email on file"}
              </SheetDescription>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <PlanBadge plan={user.plan} />
                <StatusBadge status={statusSupported ? user.status : "active"} />
                {user.roles.includes("admin") && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                    Admin access
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <code className="max-w-full truncate rounded-md border border-border bg-secondary px-2 py-1 font-mono text-[11px] text-muted-foreground">
              {user.id}
            </code>
            <Button size="sm" variant="outline" onClick={() => void copyId()}>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy ID
            </Button>
          </div>
        </SheetHeader>

        <div className="divide-y divide-border">
          <Section title="Profile" description="Editable details shown to the learner across the platform.">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="admin-full-name">Full name</Label>
                <Input
                  id="admin-full-name"
                  value={form.full_name}
                  onChange={(event) => setField("full_name", event.target.value)}
                  placeholder="Learner name"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="admin-email">Email</Label>
                <Input
                  id="admin-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => setField("email", event.target.value)}
                  placeholder="name@example.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="admin-whatsapp">WhatsApp</Label>
                <Input
                  id="admin-whatsapp"
                  value={form.whatsapp}
                  onChange={(event) => setField("whatsapp", event.target.value)}
                  placeholder="0801 234 5678"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="admin-state">State</Label>
                <Input
                  id="admin-state"
                  value={form.state}
                  onChange={(event) => setField("state", event.target.value)}
                  placeholder="Lagos"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="admin-country">Country</Label>
                <Input
                  id="admin-country"
                  value={form.country}
                  onChange={(event) => setField("country", event.target.value)}
                  placeholder="Nigeria"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="admin-goal">Daily goal (minutes)</Label>
                <Input
                  id="admin-goal"
                  type="number"
                  min={0}
                  max={1440}
                  value={form.daily_goal_minutes}
                  onChange={(event) => setField("daily_goal_minutes", event.target.value)}
                  placeholder="30"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="admin-school">Target school</Label>
                <Input
                  id="admin-school"
                  value={form.target_school}
                  onChange={(event) => setField("target_school", event.target.value)}
                  placeholder="University of Lagos"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="admin-course">Target course</Label>
                <Input
                  id="admin-course"
                  value={form.target_course}
                  onChange={(event) => setField("target_course", event.target.value)}
                  placeholder="Medicine & Surgery"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="admin-plan">Plan</Label>
                <Select value={form.plan} onValueChange={(value) => setField("plan", value as UserPlan)}>
                  <SelectTrigger id="admin-plan">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="free">Free</SelectItem>
                    <SelectItem value="premium">Premium</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-border/70 p-3 sm:col-span-1">
                <div>
                  <p className="text-sm font-medium text-foreground">Onboarding complete</p>
                  <p className="text-xs text-muted-foreground">Skips the welcome flow on next login.</p>
                </div>
                <Switch
                  checked={form.onboarded}
                  onCheckedChange={(checked) => setField("onboarded", checked)}
                  aria-label="Onboarding complete"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button onClick={handleSave} disabled={!dirty || updateUser.isPending} size="sm">
                {updateUser.isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Save changes
              </Button>
              {dirty && (
                <>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setForm(toForm(user));
                      setError(null);
                    }}
                    disabled={updateUser.isPending}
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    Discard
                  </Button>
                  <span className="text-xs text-muted-foreground">Unsaved changes</span>
                </>
              )}
            </div>
          </Section>

          <Section
            title="Roles & access"
            description="Roles live in the user_roles table and are enforced by row-level security through has_role()."
          >
            <div className="space-y-2">
              {ROLE_ORDER.map((role) => {
                const meta = ROLE_META[role];
                const Icon = meta.icon;
                const checked = user.roles.includes(role);
                const lockedSelfAdmin = role === "admin" && checked && user.id === currentUser?.id;
                return (
                  <div key={role} className="flex items-start gap-3 rounded-xl border border-border/70 p-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground">{meta.label}</p>
                      <p className="text-xs leading-relaxed text-muted-foreground">{meta.summary}</p>
                    </div>
                    <Switch
                      checked={checked}
                      onCheckedChange={(next) => handleRoleToggle(role, next)}
                      disabled={lockedSelfAdmin || rolesMutation.isPending}
                      aria-label={`${meta.label} role for ${displayName(user)}`}
                    />
                  </div>
                );
              })}
            </div>
            {user.id === currentUser?.id && (
              <p className="text-xs text-muted-foreground">
                You can&apos;t remove your own administrator role — another admin has to do it.
              </p>
            )}
          </Section>

          <Section
            title="Account status"
            description="Suspended learners are signed out and blocked from signing back in until restored."
          >
            {!statusSupported ? (
              <StatusMigrationNotice compact />
            ) : user.status === "suspended" ? (
              <div className="space-y-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
                <div className="flex items-start gap-2">
                  <Ban className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">Suspended</p>
                    <p className="text-xs text-muted-foreground">
                      {user.suspendedAt ? `${formatDateTime(user.suspendedAt)} · ${timeAgo(user.suspendedAt)}` : "Date not recorded"}
                    </p>
                    {user.suspendedReason && (
                      <p className="mt-1.5 text-xs text-foreground">
                        <span className="font-medium">Reason:</span> {user.suspendedReason}
                      </p>
                    )}
                  </div>
                </div>
                <Button size="sm" variant="outline" onClick={() => onRequestRestore(user)}>
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Restore access
                </Button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 p-4">
                <div>
                  <p className="text-sm font-medium text-foreground">Account is active</p>
                  <p className="text-xs text-muted-foreground">
                    Joined {formatDate(user.createdAt)}. Suspending blocks sign-in but keeps all data.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => onRequestSuspend(user)}
                  disabled={user.id === currentUser?.id}
                >
                  <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                  Suspend account
                </Button>
              </div>
            )}
          </Section>

          <Section title="Activity" description="Exam activity from the last 90 days, plus rewards earned.">
            {activityQuery.isLoading ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-hidden="true">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} className="h-[68px] rounded-xl" />
                ))}
              </div>
            ) : activityQuery.isError ? (
              <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                Couldn&apos;t load activity: {(activityQuery.error as Error).message}
              </p>
            ) : activity ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <Metric label="Attempts" value={formatNumber(activity.attempts)} />
                <Metric label="Completed" value={formatNumber(activity.completed)} />
                <Metric label="Avg score" value={activity.averageScore === null ? "—" : `${activity.averageScore}%`} />
                <Metric label="Last attempt" value={activity.lastAttemptAt ? timeAgo(activity.lastAttemptAt) : "None"} />
                <Metric label="Points" value={activity.points === null ? "—" : formatNumber(activity.points)} />
                <Metric label="Badges" value={formatNumber(activity.badges)} />
              </div>
            ) : null}
          </Section>

          <Section title="Account actions" description="Quick actions available without leaving the dashboard.">
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => resetMutation.mutate({ email: user.email })}
                disabled={!user.email || resetMutation.isPending}
              >
                {resetMutation.isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Send password reset
              </Button>
              <Button size="sm" variant="outline" onClick={() => void copyId()}>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy user ID
              </Button>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Password resets send a secure Supabase link to the learner&apos;s email. Deleting the auth user itself
              needs the Supabase service role and is intentionally not possible from the browser.
            </p>
          </Section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
