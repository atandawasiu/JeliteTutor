import { useEffect, useState } from "react";
import { Check, Copy, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ACCOUNT_STATUS_SQL } from "../constants";
import { displayName } from "../format";
import { useSetAccountStatus } from "../hooks";
import type { AdminUser } from "../types";

export function CopySqlButton({ className }: { className?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ACCOUNT_STATUS_SQL);
      setCopied(true);
      toast.success("Migration SQL copied to clipboard");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy automatically", { description: "Open the SQL below and copy it manually." });
    }
  };

  return (
    <Button type="button" variant="outline" size="sm" className={className} onClick={copy}>
      {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
      {copied ? "Copied" : "Copy SQL"}
    </Button>
  );
}

export function StatusMigrationNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div className="rounded-2xl border border-warning/50 bg-warning/10 p-4 text-warning-foreground">
      <div className="flex items-start gap-3">
        <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm font-semibold">Enable account suspension</p>
          <p className="mt-1 text-xs leading-relaxed">
            Your database doesn&apos;t have the account status columns yet, so learners can&apos;t be suspended from
            here. Run this migration once in the Supabase SQL editor, then reload the dashboard.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <CopySqlButton />
          </div>
          {!compact && (
            <details className="mt-2">
              <summary className="cursor-pointer text-xs font-semibold">Show migration SQL</summary>
              <pre className="mt-2 max-h-64 overflow-auto whitespace-pre rounded-lg border border-border bg-background p-3 font-mono text-[11px] text-foreground">
                {ACCOUNT_STATUS_SQL}
              </pre>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}

export function SuspendAccountDialog({
  user,
  open,
  onOpenChange,
}: {
  user: AdminUser | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [reason, setReason] = useState("");
  const mutation = useSetAccountStatus();

  useEffect(() => {
    if (open) setReason("");
  }, [open, user?.id]);

  const submit = () => {
    if (!user) return;
    mutation.mutate(
      { user, status: "suspended", reason },
      { onSuccess: () => onOpenChange(false) },
    );
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Suspend {user ? displayName(user) : "this learner"}?</AlertDialogTitle>
          <AlertDialogDescription>
            They&apos;ll be signed out and blocked from signing back in until you restore the account. Their profile,
            scores and history are kept intact.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-2">
          <Label htmlFor="suspend-reason">Reason (optional, kept in the audit trail)</Label>
          <Textarea
            id="suspend-reason"
            rows={3}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="e.g. Payment dispute, abuse report or requested pause"
          />
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(event) => {
              event.preventDefault();
              submit();
            }}
            disabled={mutation.isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {mutation.isPending ? "Suspending…" : "Suspend account"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function RestoreAccountDialog({
  user,
  open,
  onOpenChange,
}: {
  user: AdminUser | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const mutation = useSetAccountStatus();

  const submit = () => {
    if (!user) return;
    mutation.mutate(
      { user, status: "active" },
      { onSuccess: () => onOpenChange(false) },
    );
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Restore {user ? displayName(user) : "this learner"}&apos;s access?</AlertDialogTitle>
          <AlertDialogDescription>
            They&apos;ll be able to sign in and continue studying with all their existing progress.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(event) => {
              event.preventDefault();
              submit();
            }}
            disabled={mutation.isPending}
          >
            {mutation.isPending ? "Restoring…" : "Restore access"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
