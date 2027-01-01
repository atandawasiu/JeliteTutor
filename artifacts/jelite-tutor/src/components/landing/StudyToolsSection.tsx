import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/landing/SectionHeading";

const tools = [
  "Practise questions by subject and topic",
  "Time yourself against the exam clock",
  "Bookmark questions for later",
  "Track accuracy and weak areas",
  "Calculate JAMB and aggregate scores",
  "Compete on the leaderboard",
];

export function StudyToolsSection() {
  return (
    <section className="bg-background">
      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <div className="rounded-3xl bg-accent px-6 py-10 sm:px-10 sm:py-14 lg:px-14">
          <div className="grid gap-5 lg:grid-cols-[auto_1fr] lg:items-end lg:gap-14">
            <p className="font-display text-6xl font-extrabold leading-[0.95] tracking-tight text-primary dark:text-on-brand sm:text-7xl lg:text-8xl">
              Anytime,
              <br />
              anywhere.
            </p>
            <div>
              <h2 className="font-display text-2xl font-bold text-accent-foreground text-balance sm:text-3xl">
                questions, answers and progress that stay with you.
              </h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-accent-foreground/85">
                Your practice history, bookmarks and mock scores are saved to your account, so you
                can pick up on another device exactly where you stopped.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16 sm:mt-20">
          <SectionHeading
            align="center"
            eyebrow="Your study tools"
            title={
              <>
                Learn, practise and <span className="text-primary">track your progress.</span>
              </>
            }
            lead="Use practical tools to make your daily study more organised and productive."
          />

          <ul className="mx-auto mt-8 grid max-w-4xl gap-3 sm:grid-cols-2">
            {tools.map((tool) => (
              <li
                key={tool}
                className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3.5 text-[15px] font-medium text-foreground"
              >
                <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />
                {tool}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex justify-center">
            <Button asChild variant="outline" size="lg" className="h-11 rounded-xl px-6 font-semibold">
              <Link to="/tools">
                Open student tools <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
