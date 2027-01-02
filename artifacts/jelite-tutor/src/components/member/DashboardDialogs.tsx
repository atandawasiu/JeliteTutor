import { Link } from "@tanstack/react-router";
import { ArrowRight, CreditCard, Flame, Package, Target, Trophy } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type BaseDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type PointEntry = { id: string; points: number; reason: string; created_at: string };

type PointsDialogProps = BaseDialogProps & {
  weeklyPoints: number;
  allTimePoints: number;
  weeklyTests: number;
  history: PointEntry[];
};

export function PointsDialog({
  open,
  onOpenChange,
  weeklyPoints,
  allTimePoints,
  weeklyTests,
  history,
}: PointsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto rounded-3xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">Jelite Points</DialogTitle>
          <DialogDescription>
            Earn points by completing CBT challenges and helping other students in the community.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-primary/5 p-4">
            <p className="text-xs font-semibold text-primary">This week</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-foreground">{weeklyPoints}</p>
            <p className="text-xs text-muted-foreground">
              {weeklyTests} CBT challenge{weeklyTests === 1 ? "" : "s"} taken
            </p>
          </div>
          <div className="rounded-2xl bg-secondary p-4">
            <p className="text-xs font-semibold text-muted-foreground">All time</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-foreground">{allTimePoints}</p>
            <p className="text-xs text-muted-foreground">Points earned</p>
          </div>
        </div>

        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Recent activity
          </p>
          {history.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border p-4 text-sm text-muted-foreground">
              No points yet. Finish a practice test or start a discussion to earn your first points.
            </p>
          ) : (
            <ul className="flex flex-col gap-1">
              {history.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-center justify-between gap-3 rounded-xl px-2 py-2 text-sm"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium capitalize text-foreground">
                      {entry.reason.replace(/[_-]/g, " ")}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {new Date(entry.created_at).toLocaleDateString("en-NG", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </span>
                  <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                    +{entry.points}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Link
          to="/leaderboard"
          onClick={() => onOpenChange(false)}
          className="flex items-center justify-center gap-2 rounded-full border border-border py-2.5 text-sm font-semibold text-primary hover:bg-secondary"
        >
          <Trophy className="size-4" aria-hidden="true" /> View leaderboard
        </Link>
      </DialogContent>
    </Dialog>
  );
}

type PerformanceDialogProps = BaseDialogProps & {
  avgScore: number;
  bestScore: number;
  totalTests: number;
  streak: number;
  weakSubjects: { name: string; score: number }[];
};

export function PerformanceDialog({
  open,
  onOpenChange,
  avgScore,
  bestScore,
  totalTests,
  streak,
  weakSubjects,
}: PerformanceDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto rounded-3xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">Average performance</DialogTitle>
          <DialogDescription>
            A snapshot of your results across every test taken on Jelite Tutor.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-primary/5 p-3">
            <p className="font-display text-2xl font-extrabold text-foreground">{avgScore}%</p>
            <p className="text-xs text-muted-foreground">Average</p>
          </div>
          <div className="rounded-2xl bg-secondary p-3">
            <p className="font-display text-2xl font-extrabold text-foreground">{bestScore}%</p>
            <p className="text-xs text-muted-foreground">Best</p>
          </div>
          <div className="rounded-2xl bg-warning/15 p-3">
            <p className="flex items-center justify-center gap-1 font-display text-2xl font-extrabold text-foreground">
              {streak}
              <Flame className="size-4 text-warning-foreground" aria-hidden="true" />
            </p>
            <p className="text-xs text-muted-foreground">Day streak</p>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">
          Based on {totalTests} completed test{totalTests === 1 ? "" : "s"}.
        </p>

        {weakSubjects.length > 0 ? (
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              <Target className="size-3.5" aria-hidden="true" /> Focus areas
            </p>
            <ul className="flex flex-col gap-1.5">
              {weakSubjects.map((subject) => (
                <li
                  key={subject.name}
                  className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2 text-sm"
                >
                  <span className="truncate font-medium text-foreground">{subject.name}</span>
                  <span className="font-semibold text-foreground">{subject.score}%</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <Link
          to="/practice"
          onClick={() => onOpenChange(false)}
          className="flex items-center justify-center gap-2 rounded-full bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          Start practice <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </DialogContent>
    </Dialog>
  );
}

type WalletDialogProps = BaseDialogProps & { plan: "free" | "premium" };

export function WalletDialog({ open, onOpenChange, plan }: WalletDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">Transactions</DialogTitle>
          <DialogDescription>
            Wallet top-ups and plan payments will be listed here.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center rounded-2xl border border-dashed border-border px-4 py-8 text-center">
          <CreditCard className="size-8 text-muted-foreground" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-foreground">No transactions yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {plan === "premium"
              ? "You're on Jelite Premium. Your receipts will show up here."
              : "You're on the Free plan. Upgrade whenever you're ready."}
          </p>
          <Link
            to="/pricing"
            onClick={() => onOpenChange(false)}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            See plans <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function OrdersDialog({ open, onOpenChange }: BaseDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">Your orders</DialogTitle>
          <DialogDescription>Plan purchases and renewals appear here.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center rounded-2xl border border-dashed border-border px-4 py-8 text-center">
          <Package className="size-8 text-muted-foreground" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-foreground">No orders yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            When you upgrade to Premium, your order will show up here with its status and date.
          </p>
          <Link
            to="/pricing"
            onClick={() => onOpenChange(false)}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-primary hover:bg-secondary"
          >
            Browse plans <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}
