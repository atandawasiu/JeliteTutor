import { useEffect, useMemo, useState } from "react";
import {
  Ban,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eye,
  Mail,
  MoreHorizontal,
  RotateCcw,
  Search,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { ROLE_META, ROLE_ORDER } from "../constants";
import { displayName, downloadUsersCsv, formatDate, formatNumber, timeAgo } from "../format";
import {
  useAccountStatusSupport,
  useAdminUsers,
  useBulkSetAccountStatus,
  useBulkSetPlan,
  useSendPasswordReset,
} from "../hooks";
import type { AdminRole, AdminUser } from "../types";
import { RestoreAccountDialog, StatusMigrationNotice, SuspendAccountDialog } from "./AccountStatus";
import {
  ErrorPanel,
  Panel,
  PlanBadge,
  RoleBadges,
  StatusBadge,
  TableSkeleton,
  UserAvatar,
} from "./primitives";
import { UserDetailSheet } from "./UserDetailSheet";

type SortKey = "newest" | "oldest" | "name" | "attempts";

const PAGE_SIZES = [10, 25, 50] as const;

export function UsersSection({
  focusUserId = null,
  onFocusConsumed,
}: {
  focusUserId?: string | null;
  onFocusConsumed?: () => void;
}) {
  const { user: currentUser } = useAuth();
  const { data, isLoading, isError, error, refetch, isFetching } = useAdminUsers();
  const support = useAccountStatusSupport();
  const statusSupported = support.data === true;
  const resetMutation = useSendPasswordReset();
  const bulkPlan = useBulkSetPlan();
  const bulkStatus = useBulkSetAccountStatus();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sort, setSort] = useState<SortKey>("newest");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [activeUserId, setActiveUserId] = useState<string | null>(null);
  const [suspendTarget, setSuspendTarget] = useState<AdminUser | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<AdminUser | null>(null);

  const users = useMemo(() => data ?? [], [data]);
  const adminCount = users.filter((user) => user.roles.includes("admin")).length;

  useEffect(() => {
    setPage(1);
  }, [search, roleFilter, planFilter, statusFilter, sort, pageSize]);

  useEffect(() => {
    if (!data) return;
    const ids = new Set(data.map((user) => user.id));
    setSelected((prev) => {
      const next = new Set<string>();
      let changed = false;
      prev.forEach((id) => {
        if (ids.has(id)) next.add(id);
        else changed = true;
      });
      return changed ? next : prev;
    });
  }, [data]);

  useEffect(() => {
    if (!focusUserId || !data) return;
    if (data.some((user) => user.id === focusUserId)) {
      setActiveUserId(focusUserId);
      onFocusConsumed?.();
    }
  }, [focusUserId, data, onFocusConsumed]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const matches = users.filter((user) => {
      if (query && ![user.fullName, user.email, user.id].some((value) => value.toLowerCase().includes(query))) {
        return false;
      }
      if (roleFilter === "none") {
        if (user.roles.length > 0) return false;
      } else if (roleFilter !== "all" && !user.roles.includes(roleFilter as AdminRole)) {
        return false;
      }
      if (planFilter !== "all" && user.plan !== planFilter) return false;
      if (statusFilter !== "all" && user.status !== statusFilter) return false;
      return true;
    });

    const sorted = [...matches];
    switch (sort) {
      case "oldest":
        sorted.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        break;
      case "name":
        sorted.sort((a, b) => displayName(a).localeCompare(displayName(b)));
        break;
      case "attempts":
        sorted.sort((a, b) => b.attempts - a.attempts);
        break;
      default:
        sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    return sorted;
  }, [users, search, roleFilter, planFilter, statusFilter, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const paged = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const selectedUsers = users.filter((user) => selected.has(user.id));
  const pageAllSelected = paged.length > 0 && paged.every((user) => selected.has(user.id));

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const togglePage = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (pageAllSelected) paged.forEach((user) => next.delete(user.id));
      else paged.forEach((user) => next.add(user.id));
      return next;
    });
  };

  const clearFilters = () => {
    setSearch("");
    setRoleFilter("all");
    setPlanFilter("all");
    setStatusFilter("all");
    setSort("newest");
  };

  const requireStatusSupport = () => {
    toast.error("Database upgrade needed", {
      description: "Run the account status migration to enable suspensions.",
    });
  };

  const handleBulkSuspend = () => {
    if (!statusSupported) return requireStatusSupport();
    if (selectedUsers.some((user) => user.id === currentUser?.id)) {
      toast.error("You can't suspend your own account");
      return;
    }
    const targets = selectedUsers.filter((user) => user.status !== "suspended");
    if (targets.length === 0) {
      toast.info("Everyone selected is already suspended");
      return;
    }
    bulkStatus.mutate({
      users: targets,
      status: "suspended",
      reason: "Suspended in bulk from the admin dashboard",
    });
  };

  const handleBulkRestore = () => {
    if (!statusSupported) return requireStatusSupport();
    const targets = selectedUsers.filter((user) => user.status === "suspended");
    if (targets.length === 0) {
      toast.info("Everyone selected is already active");
      return;
    }
    bulkStatus.mutate({ users: targets, status: "active" });
  };

  const copyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      toast.success("User ID copied");
    } catch {
      toast.error("Couldn't copy the user ID");
    }
  };

  const exportCsv = () => {
    const rows = selectedUsers.length > 0 ? selectedUsers : filtered;
    if (rows.length === 0) return;
    downloadUsersCsv(rows);
    toast.success(`Exported ${rows.length} learner${rows.length === 1 ? "" : "s"} to CSV`);
  };

  if (isError) {
    return <ErrorPanel message={(error as Error).message} onRetry={() => refetch()} retrying={isFetching} />;
  }

  const activeUser = activeUserId ? users.find((user) => user.id === activeUserId) ?? null : null;

  return (
    <>
      <div className="space-y-4">
        {support.data === false && <StatusMigrationNotice />}

        <Panel className="overflow-hidden p-0">
          <div className="space-y-4 border-b border-border p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-foreground">Learner directory</h3>
                <p className="text-xs text-muted-foreground">
                  {isLoading
                    ? "Loading learners…"
                    : `${formatNumber(filtered.length)} of ${formatNumber(users.length)} learners match these filters`}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={exportCsv} disabled={isLoading || filtered.length === 0}>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Export CSV
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[210px] flex-1 sm:max-w-xs">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name, email or ID"
                  aria-label="Search learners"
                  className="pl-9"
                />
              </div>

              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="h-9 w-[150px]" aria-label="Filter by role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All roles</SelectItem>
                  {ROLE_ORDER.map((role) => (
                    <SelectItem key={role} value={role}>
                      {ROLE_META[role].label}
                    </SelectItem>
                  ))}
                  <SelectItem value="none">No roles</SelectItem>
                </SelectContent>
              </Select>

              <Select value={planFilter} onValueChange={setPlanFilter}>
                <SelectTrigger className="h-9 w-[140px]" aria-label="Filter by plan">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All plans</SelectItem>
                  <SelectItem value="premium">Premium</SelectItem>
                  <SelectItem value="free">Free</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter} disabled={!statusSupported}>
                <SelectTrigger className="h-9 w-[150px]" aria-label="Filter by account status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sort} onValueChange={(value) => setSort(value as SortKey)}>
                <SelectTrigger className="h-9 w-[160px]" aria-label="Sort learners">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest first</SelectItem>
                  <SelectItem value="oldest">Oldest first</SelectItem>
                  <SelectItem value="name">Name A–Z</SelectItem>
                  <SelectItem value="attempts">Most attempts</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {selectedUsers.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-b border-border bg-primary/5 px-4 py-3 sm:px-5">
              <p className="mr-1 text-sm font-semibold text-foreground">{selectedUsers.length} selected</p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => bulkPlan.mutate({ users: selectedUsers, plan: "premium" })}
                disabled={bulkPlan.isPending}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Make premium
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => bulkPlan.mutate({ users: selectedUsers, plan: "free" })}
                disabled={bulkPlan.isPending}
              >
                Move to free
              </Button>
              <Button size="sm" variant="outline" onClick={handleBulkSuspend} disabled={bulkStatus.isPending || !statusSupported}>
                <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                Suspend
              </Button>
              <Button size="sm" variant="outline" onClick={handleBulkRestore} disabled={bulkStatus.isPending || !statusSupported}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Restore
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
                Clear selection
              </Button>
            </div>
          )}

          {isLoading ? (
            <div className="p-4 sm:p-5">
              <TableSkeleton rows={6} />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
              <p className="font-display text-base font-semibold text-foreground">
                {users.length === 0 ? "No learners yet" : "No learners match these filters"}
              </p>
              <p className="max-w-sm text-sm text-muted-foreground">
                {users.length === 0
                  ? "New signups appear here as soon as someone creates an account."
                  : "Try a different search term or reset the filters to see everyone."}
              </p>
              {users.length > 0 && (
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[980px] text-sm">
                  <thead>
                    <tr className="border-b border-border bg-secondary/40 text-left text-[11px] uppercase tracking-wide text-muted-foreground">
                      <th scope="col" className="w-10 px-4 py-2.5">
                        <Checkbox
                          checked={pageAllSelected}
                          onCheckedChange={togglePage}
                          aria-label="Select all learners on this page"
                          disabled={paged.length === 0}
                        />
                      </th>
                      <th scope="col" className="px-4 py-2.5 font-medium">Learner</th>
                      <th scope="col" className="px-4 py-2.5 font-medium">Roles</th>
                      <th scope="col" className="px-4 py-2.5 font-medium">Plan</th>
                      <th scope="col" className="px-4 py-2.5 font-medium">Status</th>
                      <th scope="col" className="px-4 py-2.5 font-medium">Activity (90d)</th>
                      <th scope="col" className="px-4 py-2.5 font-medium">Joined</th>
                      <th scope="col" className="w-12 px-4 py-2.5">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {paged.map((user) => (
                      <tr
                        key={user.id}
                        onClick={() => setActiveUserId(user.id)}
                        className="cursor-pointer border-b border-border transition-colors last:border-0 hover:bg-secondary/50"
                      >
                        <td className="px-4 py-3" onClick={(event) => event.stopPropagation()}>
                          <Checkbox
                            checked={selected.has(user.id)}
                            onCheckedChange={() => toggleSelect(user.id)}
                            aria-label={`Select ${displayName(user)}`}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <UserAvatar user={user} size="sm" />
                            <div className="min-w-0">
                              <p className="flex items-center gap-1.5 truncate text-sm font-medium text-foreground">
                                {displayName(user)}
                                {user.id === currentUser?.id && (
                                  <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                                    You
                                  </span>
                                )}
                              </p>
                              <p className="max-w-[240px] truncate text-xs text-muted-foreground">
                                {user.email || "No email on file"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <RoleBadges roles={user.roles} limit={2} />
                        </td>
                        <td className="px-4 py-3">
                          <PlanBadge plan={user.plan} />
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={statusSupported ? user.status : "active"} />
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm font-medium text-foreground">{formatNumber(user.attempts)}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {user.averageScore === null ? "No scores yet" : `${user.averageScore}% avg score`}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm text-foreground">{formatDate(user.createdAt)}</p>
                          <p className="text-[11px] text-muted-foreground">{timeAgo(user.createdAt)}</p>
                        </td>
                        <td className="px-4 py-3" onClick={(event) => event.stopPropagation()}>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                aria-label={`Actions for ${displayName(user)}`}
                              >
                                <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56">
                              <DropdownMenuLabel>Manage learner</DropdownMenuLabel>
                              <DropdownMenuItem onSelect={() => setActiveUserId(user.id)}>
                                <Eye className="h-4 w-4" aria-hidden="true" />
                                Open profile
                              </DropdownMenuItem>
                              <DropdownMenuItem onSelect={() => void copyId(user.id)}>
                                <Copy className="h-4 w-4" aria-hidden="true" />
                                Copy user ID
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={() => resetMutation.mutate({ email: user.email })}
                                disabled={!user.email || resetMutation.isPending}
                              >
                                <Mail className="h-4 w-4" aria-hidden="true" />
                                Send password reset
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              {user.status === "suspended" ? (
                                <DropdownMenuItem
                                  onSelect={() => (statusSupported ? setRestoreTarget(user) : requireStatusSupport())}
                                >
                                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                                  Restore access
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  onSelect={() => (statusSupported ? setSuspendTarget(user) : requireStatusSupport())}
                                  disabled={user.id === currentUser?.id}
                                  className="text-destructive focus:text-destructive"
                                >
                                  <Ban className="h-4 w-4" aria-hidden="true" />
                                  Suspend account
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>Rows per page</span>
                  <Select value={String(pageSize)} onValueChange={(value) => setPageSize(Number(value))}>
                    <SelectTrigger className="h-8 w-[76px]" aria-label="Rows per page">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PAGE_SIZES.map((size) => (
                        <SelectItem key={size} value={String(size)}>
                          {size}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    Page {currentPage} of {pageCount}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                    disabled={currentPage <= 1}
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setPage((prev) => Math.min(pageCount, prev + 1))}
                    disabled={currentPage >= pageCount}
                    aria-label="Next page"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </Panel>
      </div>

      <UserDetailSheet
        user={activeUser}
        open={activeUserId !== null && activeUser !== null}
        onOpenChange={(open) => {
          if (!open) setActiveUserId(null);
        }}
        statusSupported={statusSupported}
        adminCount={adminCount}
        onRequestSuspend={setSuspendTarget}
        onRequestRestore={setRestoreTarget}
      />

      <SuspendAccountDialog
        user={suspendTarget}
        open={suspendTarget !== null}
        onOpenChange={(open) => {
          if (!open) setSuspendTarget(null);
        }}
      />

      <RestoreAccountDialog
        user={restoreTarget}
        open={restoreTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRestoreTarget(null);
        }}
      />
    </>
  );
}
