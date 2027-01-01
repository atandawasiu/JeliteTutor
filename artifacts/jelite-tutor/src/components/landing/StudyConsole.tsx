import { Check, Clock, Lock, Sparkles, TrendingUp } from "lucide-react";

const options = [
  { key: "A", value: "10 J" },
  { key: "B", value: "25 J" },
  { key: "C", value: "50 J" },
  { key: "D", value: "100 J" },
];

const CORRECT_KEY = "B";

export function StudyConsole() {
  return (
    <div className="relative mx-auto w-full max-w-[520px] pb-8 sm:pb-4">
      <div
        role="img"
        aria-label="Preview of a Jelite Tutor practice question: a timed JAMB Physics CBT question with multiple-choice options and an AI explanation"
        className="overflow-hidden rounded-2xl border border-border bg-card shadow-hero"
      >
        <div className="flex items-center gap-3 border-b border-border bg-secondary/70 px-4 py-3">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-muted-foreground/30" />
            <span className="size-2.5 rounded-full bg-muted-foreground/30" />
            <span className="size-2.5 rounded-full bg-muted-foreground/30" />
          </span>
          <span className="flex min-w-0 flex-1 items-center gap-1.5 rounded-md bg-background px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
            <Lock className="size-3 shrink-0" />
            <span className="truncate">jelite-tutor.app/practice</span>
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 px-5 pt-5 sm:px-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
              JAMB UTME · Physics
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">Question 12 of 40</p>
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 font-mono text-xs font-semibold text-primary">
            <Clock className="size-3.5" aria-hidden="true" />
            28:14
          </span>
        </div>

        <div className="px-5 pb-5 pt-3 sm:px-6 sm:pb-6">
          <p className="text-[15px] font-medium leading-relaxed text-foreground">
            A body of mass 2 kg moves with a velocity of 5 m/s. What is its kinetic energy?
          </p>

          <ul className="mt-4 grid gap-2">
            {options.map((option) => {
              const correct = option.key === CORRECT_KEY;
              return (
                <li
                  key={option.key}
                  className={
                    correct
                      ? "flex items-center gap-3 rounded-xl border border-primary bg-primary/5 px-3 py-2.5"
                      : "flex items-center gap-3 rounded-xl border border-border bg-background px-3 py-2.5"
                  }
                >
                  <span
                    className={
                      correct
                        ? "flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-[11px] font-bold text-primary-foreground"
                        : "flex size-6 shrink-0 items-center justify-center rounded-md bg-secondary text-[11px] font-bold text-muted-foreground"
                    }
                  >
                    {option.key}
                  </span>
                  <span className="flex-1 font-mono text-sm text-foreground">{option.value}</span>
                  {correct ? <Check className="size-4 text-primary" aria-hidden="true" /> : null}
                </li>
              );
            })}
          </ul>

          <div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 p-3.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-primary">
              <Sparkles className="size-3.5" aria-hidden="true" />
              AI explanation
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-foreground">
              {"Kinetic energy is half the mass times the square of the velocity: ½ × 2 × 5² = 25 J. Option B is correct."}
            </p>
          </div>

          <div className="mt-4 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
              <div className="h-full w-[30%] rounded-full bg-primary" />
            </div>
            <span className="font-mono text-[11px] text-muted-foreground">12 / 40</span>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="absolute -bottom-1 right-3 flex items-center gap-2.5 rounded-xl border border-border bg-card px-3.5 py-2.5 shadow-card-hover sm:-bottom-5"
      >
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <TrendingUp className="size-4" />
        </span>
        <span>
          <span className="block text-xs font-semibold text-foreground">Mock score up 14%</span>
          <span className="block text-[11px] text-muted-foreground">Last 5 sessions</span>
        </span>
      </div>
    </div>
  );
}
