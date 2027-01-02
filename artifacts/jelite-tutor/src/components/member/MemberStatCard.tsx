import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type MemberStatCardProps = {
  label: string;
  value: string | number;
  caption: string;
  action?: ReactNode;
  tone?: "primary" | "secondary" | "warning";
  className?: string;
};

const TONES = {
  primary: {
    card: "border-primary/15 bg-primary/5",
    label: "text-primary",
    caption: "text-muted-foreground",
  },
  secondary: {
    card: "border-border bg-secondary",
    label: "text-muted-foreground",
    caption: "text-muted-foreground",
  },
  warning: {
    card: "border-warning/30 bg-warning/15",
    label: "text-warning-foreground",
    caption: "text-warning-foreground/80",
  },
} as const;

/** Soft tinted member dashboard card: label, large value, caption and a pill action. */
export function MemberStatCard({
  label,
  value,
  caption,
  action,
  tone = "primary",
  className,
}: MemberStatCardProps) {
  const styles = TONES[tone];

  return (
    <section className={cn("flex flex-col rounded-3xl border p-5", styles.card, className)}>
      <h2 className={cn("font-display text-sm font-bold", styles.label)}>{label}</h2>
      <p className="mt-8 font-display text-4xl font-extrabold leading-none tracking-tight text-foreground">
        {value}
      </p>
      <p className={cn("mt-2 text-sm", styles.caption)}>{caption}</p>
      {action ? <div className="mt-4 flex">{action}</div> : null}
    </section>
  );
}
