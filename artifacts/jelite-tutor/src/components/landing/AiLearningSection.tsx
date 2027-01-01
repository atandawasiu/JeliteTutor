import { Link } from "@tanstack/react-router";
import { ArrowRight, Calculator, Check, GraduationCap } from "lucide-react";
import { SectionHeading } from "@/components/landing/SectionHeading";

const aiPoints = [
  "Understand why an answer is correct",
  "Step-by-step workings for maths and science",
  "Follow-up questions to the AI study assistant",
  "Guidance on courses, schools and careers",
  "Instant equation solving with WolframAlpha",
];

const calculators = [
  {
    icon: Calculator,
    title: "JAMB Score Calculator",
    copy: "Add up your four JAMB subject scores and see how far you are from your target.",
    to: "/tools",
  },
  {
    icon: GraduationCap,
    title: "Aggregate Score Calculator",
    copy: "Combine JAMB, Post-UTME and O'Level points to estimate your aggregate score.",
    to: "/tools",
  },
] as const;

export function AiLearningSection() {
  return (
    <section className="border-b border-border bg-secondary/60">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="Smarter learning"
              title={
                <>
                  Don&apos;t just memorise answers. <span className="text-primary">Understand them.</span>
                </>
              }
              lead="Jelite Tutor goes beyond showing the correct answer. AI explanations walk you through the reasoning behind each question, so every practice session teaches you something."
            />
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
              Ask the AI study assistant to break down a topic, or talk to the AI counsellor about
              admission requirements, course choices and career paths.
            </p>
            <Link
              to="/practice"
              className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              Start a practice session
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 shadow-card-hover sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary">AI assistance</p>
            <ul className="mt-4 divide-y divide-border">
              {aiPoints.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 py-3.5 [&:first-child]:pt-1 [&:last-child]:pb-1"
                >
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-[15px] leading-relaxed text-foreground">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {calculators.map((calculator) => (
            <Link
              key={calculator.title}
              to={calculator.to}
              className="group flex items-start gap-4 rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <calculator.icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 font-display text-base font-bold text-foreground">
                  {calculator.title}
                  <ArrowRight
                    className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                  {calculator.copy}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
