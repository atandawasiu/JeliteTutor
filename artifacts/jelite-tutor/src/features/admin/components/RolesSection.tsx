import { useMemo, useState } from "react";
import { ArrowRight, Search, ShieldCheck, UserPlus } from "lucide-react";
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
import { useAuth } from "@/hooks/useAuth";
import { ROLE_META, ROLE_ORDER } from "../constants";
import { displayName, formatNumber } from "../format";
import { useAdminUsers, useSetUserRoles } from "../hooks";
import type { AdminRole } from "../types";
import { ErrorPanel, Panel, PanelHeading, RoleBadges, TableSkeleton, UserAvatar } from "./primitives";

export function RolesSection({ onOpenUser }: { onOpenUser: (userId: string) => void }) {
  const { user: currentUser } = useAuth();
  const { data, isLoading, isError, error, refetch, isFetching } = useAdminUsers();
  const rolesMutation = useSetUserRoles();

  const [grantSearch, setGrantSearch] = useState("");
  const [grantUserId, setGrantUserId] = useState("");
  const [grantRole, setGrantRole] = useState<AdminRole>("contributor");

  const users = useMemo(() => data ?? [], [data]);
  const adminCount = users.filter((user) => user.roles.includes("admin")).length;

  const roleCounts = useMemo(() => {
    const counts: Partial<Record<AdminRole, number>> = {};
    for (const user of users) {
      for (const role of user.roles) {
        counts[role] = (counts[role] ?? 0) + 1;
      }
    }
    return counts;
  }, [users]);

  const grantCandidates = useMemo(() => {
    const query = grantSearch.trim().toLowerCase();
    return users
      .filter((user) => {
        if (!query) return true;
        return user.fullName.toLowerCase().includes(query) || user.email.toLowerCase().includes(query);
      })
      .sort((a, b) => displayName(a).localeCompare(displayName(b)))
      .slice(0, 40);
  }, [users, grantSearch]);

  const roleHolders = useMemo(
    () =>
      users
        .filter((user) => user.roles.some((role) => role !== "student"))
        .sort((a, b) => displayName(a).localeCompare(displayName(b))),
    [users],
  );

  const selectedUser = users.find((user) => user.id === grantUserId) ?? null;

  const handleGrant = () => {
    if (!selectedUser) {
      toast.error("Pick a learner first");
      return;
    }
    const statusLabel = ROLE_META[grantRole].label;
    if (selectedUser.roles.includes(grantRole)) {
      toast.info(`${displayName(selectedUser)} already has the ${statusLabel} role`);
      return;
    }
    rolesMutation.mutate(
      { user: selectedUser, nextRoles: [...selectedUser.roles, grantRole], adminCount },
      { onSuccess: () => setGrantUserId("") },
    );
  };

  if (isError) {
    return <ErrorPanel message={(error as Error).message} onRetry={() => refetch()} retrying={isFetching} />;
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {ROLE_ORDER.map((role) => {
          const meta = ROLE_META[role];
          const Icon = meta.icon;
          return (
            <article key={role} className="flex flex-col rounded-2xl border border-border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="text-right">
                  <p className="font-display text-2xl font-bold leading-none text-foreground">
                    {isLoading ? "—" : formatNumber(roleCounts[role] ?? 0)}
                  </p>
                  <p className="mt-1 text-[11px] uppercase tracking-wide text-muted-foreground">
                    {role === "student" ? "default role" : "holders"}
                  </p>
                </div>
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-foreground">{meta.label}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{meta.summary}</p>
              <ul className="mt-3 space-y-1.5">
                {meta.capabilities.map((capability) => (
                  <li key={capability} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                    {capability}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <Panel className="lg:col-span-2">
          <PanelHeading
            title="Grant a role"
            description="Add a role to an existing learner. Access takes effect the next time their session refreshes."
          />
          {isLoading ? (
            <TableSkeleton rows={3} />
          ) : (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="role-grant-search">Find a learner</Label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    id="role-grant-search"
                    value={grantSearch}
                    onChange={(event) => setGrantSearch(event.target.value)}
                    placeholder="Search name or email"
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="role-grant-user">Learner</Label>
                <Select value={grantUserId} onValueChange={setGrantUserId}>
                  <SelectTrigger id="role-grant-user">
                    <SelectValue placeholder={grantCandidates.length === 0 ? "No learners found" : "Choose a learner"} />
                  </SelectTrigger>
                  <SelectContent>
                    {grantCandidates.length === 0 ? (
                      <SelectItem value="__none" disabled>
                        No learners found
                      </SelectItem>
                    ) : (
                      grantCandidates.map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          {displayName(user)}
                          {user.email ? ` — ${user.email}` : ""}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="role-grant-role">Role</Label>
                <Select value={grantRole} onValueChange={(value) => setGrantRole(value as AdminRole)}>
                  <SelectTrigger id="role-grant-role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLE_ORDER.map((role) => (
                      <SelectItem key={role} value={role}>
                        {ROLE_META[role].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedUser && (
                <div className="rounded-xl border border-border/70 bg-secondary/40 p-3">
                  <div className="flex items-center gap-2.5">
                    <UserAvatar user={selectedUser} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{displayName(selectedUser)}</p>
                      <p className="truncate text-xs text-muted-foreground">{selectedUser.email}</p>
                    </div>
                  </div>
                  <div className="mt-2">
                    <RoleBadges roles={selectedUser.roles} limit={6} />
                  </div>
                </div>
              )}

              <Button className="w-full" onClick={handleGrant} disabled={!selectedUser || rolesMutation.isPending}>
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                {rolesMutation.isPending ? "Saving…" : `Grant ${ROLE_META[grantRole].label} role`}
              </Button>
            </div>
          )}
        </Panel>

        <Panel className="lg:col-span-3">
          <PanelHeading
            title="Team & partner access"
            description="Everyone holding a role beyond the default learner role."
          />
          {isLoading ? (
            <TableSkeleton rows={5} />
          ) : roleHolders.length === 0 ? (
            <p className="rounded-xl bg-secondary/70 p-5 text-sm text-muted-foreground">
              No one holds an elevated role yet. Grant a role on the left to get started.
            </p>
          ) : (
            <ul className="max-h-[420px] divide-y divide-border overflow-y-auto pr-1">
              {roleHolders.map((user) => (
                <li key={user.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <UserAvatar user={user} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {displayName(user)}
                      {user.id === currentUser?.id && (
                        <span className="ml-1.5 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                          You
                        </span>
                      )}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <RoleBadges roles={user.roles} limit={4} />
                  <Button variant="ghost" size="sm" onClick={() => onOpenUser(user.id)} className="shrink-0 text-primary">
                    Manage
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-xs leading-relaxed text-muted-foreground">
          Roles are rows in <code className="rounded bg-secondary px-1 py-0.5 font-mono text-[11px]">user_roles</code>{" "}
          and are enforced by Supabase row-level security using{" "}
          <code className="rounded bg-secondary px-1 py-0.5 font-mono text-[11px]">has_role(auth.uid(), &apos;admin&apos;)</code>.
          The dashboard never bypasses those policies — if a policy denies a change, the action fails and you&apos;ll see
          the database error.
        </p>
      </div>
    </div>
  );
}
