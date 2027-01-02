import type { ReactNode } from "react";
import { AlertCircle, Loader2, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { ROLE_META, ROLE_ORDER } from "../constants";
import { initials } from "../format";
import type { AccountStatus, AdminRole, AdminUser, UserPlan } from "../types";

export function UserAvatar({
  user,
  size = "md",
}: {
  user: Pick<AdminUser, "fullName" | "email" | "status">;
  size?: "sm" | "md" | "lg";
}) {
  const sizeClass = size === "lg" ? "h-12 w-12 text-base" : size === "sm" ? "h-8 w-8 text-[11px]" : "h-10 w-10 text-sm";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold uppercase text-primary",
        user.status === "suspended" && "bg-muted text-muted-foreground ring-1 ring-destructive/40",
        sizeClass,
      )}
    >
      {initials(user)}
    </span>
  );
}

export function PlanBadge({ plan }: { plan: UserPlan }) {
  if (plan === "premium") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
        <Sparkles className="h-3 w-3" aria-hidden="true" />
        Premium
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">
      Free
    </span>
  );
}

export function StatusBadge({ status }: { status: AccountStatus }) {
  const suspended = status === "suspended";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium",
        suspended
          ? "border-destructive/30 bg-destructive/10 text-destructive"
          : "border-success/30 bg-success/10 text-success",
      )}
    >
      <span
        aria-hidden="true"
        className={cn("h-1.5 w-1.5 rounded-full", suspended ? "bg-destructive" : "bg-success")}
      />
      {suspended ? "Suspended" : "Active"}
    </span>
  );
}

export function RoleBadges({ roles, limit = 3 }: { roles: AdminRole[]; limit?: number }) {
  const ordered = ROLE_ORDER.filter((role) => roles.includes(role));
  if (ordered.length === 0) {
    return <span className="text-xs text-muted-foreground">No roles</span>;
  }
  const visible = ordered.slice(0, limit);
  const overflow = ordered.length - visible.length;
  return (
    <span className="flex flex-wrap items-center gap-1">
      {visible.map((role) => {
        const meta = ROLE_META[role];
        const Icon = meta.icon;
        return (
          <span
            key={role}
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium",
              role === "admin"
                ? "border-primary/30 bg-primary/10 text-primary"
                : "border-border bg-secondary text-secondary-foreground",
            )}
          >
            <Icon className="h-3 w-3" aria-hidden="true" />
            {meta.label}
          </span>
        );
      })}
      {overflow > 0 && (
        <span className="rounded-full border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
          +{overflow}
        </span>
      )}
    </span>
  );
}

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn("rounded-2xl border border-border bg-card p-5", className)}>{children}</section>;
}

export function PanelHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="font-display text-base font-semibold text-foreground">{title}</h3>
        {description && <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function ErrorPanel({
  title = "We couldn't load this data",
  message,
  onRetry,
  retrying = false,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
}) {
  return (
    <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-display text-base font-semibold text-foreground">{title}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            The dashboard couldn&apos;t reach Supabase. Check the database connection, then try again.
          </p>
          <code className="mt-2 block overflow-x-auto rounded-lg border border-border bg-background px-3 py-2 font-mono text-xs text-destructive">
            {message}
          </code>
          {onRetry && (
            <Button variant="outline" size="sm" className="mt-3" onClick={onRetry} disabled={retrying}>
              {retrying ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Retry
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2" aria-hidden="true">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 rounded-xl border border-border/70 p-3">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function StatTileSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-card p-5" aria-hidden="true">
      <Skeleton className="h-9 w-9 rounded-xl" />
      <Skeleton className="mt-4 h-7 w-20" />
      <Skeleton className="mt-2 h-3 w-28" />
    </div>
  );
}
