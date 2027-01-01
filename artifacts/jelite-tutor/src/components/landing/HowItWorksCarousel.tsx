import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Clock, Sparkles, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/motion/Carousel";
import { SectionHeading } from "@/components/landing/SectionHeading";

const steps = [
  {
    title: "Choose your exam and subjects",
    copy: "Start with JAMB, WAEC, NECO, Post-UTME, SAT or IELTS. Jelite Tutor loads the subjects, topics and timing that match the exam you are sitting.",
    bullets: [
      "Every major Nigerian exam, plus SAT and IELTS",
      "Your subject combination is saved to your dashboard",
    ],
    cta: "Browse exams",
    to: "/exams" as const,
  },
  {
    title: "Practise by topic or sit a timed mock",
    copy: "Answer past questions with instant marking, or run a full CBT simulation that keeps the same countdown pressure as exam day.",
    bullets: [
      "Practice mode explains each answer as you go",
      "Custom CBT simulator with your own subjects and question count",
    ],
    cta: "Open practice",
    to: "/practice" as const,
  },
  {
    title: "Review with AI explanations",
    copy: "Every wrong answer can be unpacked step by step by Elite AI, so you fix the reasoning behind the mistake instead of memorising the result.",
    bullets: [
      "Ask follow-up questions on any question",
      "Bookmark the questions you want to revisit",
    ],
    cta: "Chat with Elite AI",
    to: "/chat" as const,
  },
  {
    title: "Track progress and keep climbing",
    copy: "Scores, streaks and weak topics roll into your dashboard and leaderboard position, so each week starts with a clear next target.",
    bullets: [
      "Score history broken down by subject",
      "Leaderboard ranking against other candidates",
    ],
    cta: "Open dashboard",
    to: "/dashboard" as const,
  },
];

export function HowItWorksCarousel() {
  return (
    <section className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <SectionHeading
          eyebrow="How it works"
          title={
            <>
              From your first question to{" "}
              <span className="text-primary">exam-day confidence.</span>
            </>
          }
          lead="Four steps make up the study loop. Move through them in order, or jump back to whichever one your results point to."
        />

        <Carousel
          ariaLabel="How Jelite Tutor works"
          autoplayDelay={7000}
          className="mt-10 sm:mt-12"
        >
          {steps.map((step, index) => (
            <article
              key={step.title}
              className="grid gap-8 rounded-3xl border border-border bg-card p-6 sm:p-8 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-12 lg:p-10"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary">
                  Step {index + 1} of {steps.length}
                </p>
                <h3 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-foreground text-balance sm:text-3xl">
                  {step.title}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">{step.copy}</p>
                <ul className="mt-5 flex flex-col gap-2.5">
                  {step.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5 text-sm text-foreground">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                      {bullet}
                    </li>
                  ))}
                </ul>
                <Button asChild variant="outline" className="mt-6 rounded-xl font-semibold">
                  <Link to={step.to}>
                    {step.cta}
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </div>

              <StepVisual index={index} />
            </article>
          ))}
        </Carousel>
      </div>
    </section>
  );
}

function StepVisual({ index }: { index: number }) {
  if (index === 0) return <ExamPickerVisual />;
  if (index === 1) return <QuestionVisual />;
  if (index === 2) return <ExplanationVisual />;
  return <ProgressVisual />;
}

function ExamPickerVisual() {
  const exams = [
    { name: "JAMB UTME", meta: "4 subjects · 180 min", selected: true },
    { name: "WAEC WASSCE", meta: "8 subjects · 120 min", selected: false },
    { name: "NECO SSCE", meta: "8 subjects · 120 min", selected: false },
    { name: "Post-UTME", meta: "School screening", selected: false },
  ];

  return (
    <div
      role="img"
      aria-label="Exam picker showing JAMB UTME selected among WAEC, NECO and Post-UTME"
      className="rounded-2xl border border-border bg-background p-4 shadow-sm sm:p-5"
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
        Choose an exam
      </p>
      <ul className="mt-3 flex flex-col gap-2">
        {exams.map((exam) => (
          <li
            key={exam.name}
            className={
              exam.selected
                ? "flex items-center justify-between gap-3 rounded-xl border border-primary bg-primary/5 px-3.5 py-3"
                : "flex items-center justify-between gap-3 rounded-xl border border-border px-3.5 py-3"
            }
          >
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-foreground">{exam.name}</span>
              <span className="block text-xs text-muted-foreground">{exam.meta}</span>
            </span>
            {exam.selected ? (
              <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function QuestionVisual() {
  const options = [
    { key: "A", value: "10 J" },
    { key: "B", value: "25 J" },
    { key: "C", value: "50 J" },
    { key: "D", value: "100 J" },
  ];

  return (
    <div
      role="img"
      aria-label="Timed Physics question with four options and the correct answer marked"
      className="rounded-2xl border border-border bg-background p-4 shadow-sm sm:p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
          JAMB UTME · Physics
        </p>
        <span className="flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-primary">
          <Clock className="size-3" aria-hidden="true" />
          28:14
        </span>
      </div>
      <p className="mt-2.5 text-sm font-medium leading-relaxed text-foreground">
        A body of mass 2 kg moves at 5 m/s. What is its kinetic energy?
      </p>
      <ul className="mt-3 grid gap-1.5">
        {options.map((option) => {
          const correct = option.key === "B";
          return (
            <li
              key={option.key}
              className={
                correct
                  ? "flex items-center gap-2.5 rounded-lg border border-primary bg-primary/5 px-3 py-2"
                  : "flex items-center gap-2.5 rounded-lg border border-border px-3 py-2"
              }
            >
              <span
                className={
                  correct
                    ? "flex size-5 shrink-0 items-center justify-center rounded bg-primary text-[10px] font-bold text-primary-foreground"
                    : "flex size-5 shrink-0 items-center justify-center rounded bg-secondary text-[10px] font-bold text-muted-foreground"
                }
              >
                {option.key}
              </span>
              <span className="flex-1 font-mono text-xs text-foreground">{option.value}</span>
              {correct ? <Check className="size-3.5 text-primary" aria-hidden="true" /> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ExplanationVisual() {
  return (
    <div
      role="img"
      aria-label="Elite AI explaining why the kinetic energy answer is correct"
      className="flex flex-col gap-3 rounded-2xl border border-border bg-background p-4 shadow-sm sm:p-5"
    >
      <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-xs leading-relaxed text-primary-foreground">
        Why is B the answer? Show me the steps.
      </div>
      <div className="max-w-[92%] rounded-2xl rounded-bl-md border border-border bg-secondary/60 px-3.5 py-3">
        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
          <Sparkles className="size-3" aria-hidden="true" />
          Elite AI
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-foreground">
          {
            "Kinetic energy is half the mass times the square of the velocity. Substituting m = 2 kg and v = 5 m/s gives ½ × 2 × 25 = 25 J, so option B is correct."
          }
        </p>
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2">
        <span className="text-xs text-muted-foreground">Ask a follow-up question…</span>
        <span className="ml-auto flex size-6 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <ArrowRight className="size-3" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

function ProgressVisual() {
  const subjects = [
    { name: "Physics", score: 72 },
    { name: "Chemistry", score: 64 },
    { name: "Biology", score: 58 },
  ];

  return (
    <div
      role="img"
      aria-label="Score tracker showing practice accuracy for Physics, Chemistry and Biology"
      className="rounded-2xl border border-border bg-background p-4 shadow-sm sm:p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
          This week&apos;s accuracy
        </p>
        <span className="flex items-center gap-1 rounded-full bg-success/10 px-2.5 py-1 text-[11px] font-semibold text-success">
          <TrendingUp className="size-3" aria-hidden="true" />
          +8%
        </span>
      </div>
      <ul className="mt-4 flex flex-col gap-3.5">
        {subjects.map((subject) => (
          <li key={subject.name}>
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-foreground">{subject.name}</span>
              <span className="font-mono text-muted-foreground">{subject.score}%</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary">
              <span
                className="block h-full rounded-full bg-primary"
                style={{ width: `${subject.score}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 rounded-xl bg-secondary/60 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
        Weak spot: <span className="font-semibold text-foreground">Biology · Genetics</span> — 12
        questions ready to retry.
      </p>
    </div>
  );
}
