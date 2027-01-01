import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/landing/SectionHeading";

const cards = [
  {
    title: "50,000+ Past Questions",
    copy: "Practise questions from major Nigerian examinations and review the answers and explanations.",
  },
  {
    title: "AI Explanations",
    copy: "Understand why an answer is correct instead of simply memorising it.",
  },
  {
    title: "CBT Practice",
    copy: "Sit timed, computer-based tests in an exam-style interface before the real thing.",
  },
  {
    title: "Any Device",
    copy: "Start on your phone and finish on your laptop — your sessions, bookmarks and scores follow you.",
  },
];

export function EverythingSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-hero">
        <div aria-hidden="true" className="bg-dot-grid pointer-events-none absolute inset-0 opacity-60" />

        <div className="relative p-6 sm:p-10 lg:p-14">
          <SectionHeading
            tone="onBrand"
            eyebrow="Everything in one place"
            title="Study. Understand. Practise."
            lead="One account holds your questions, explanations, mocks and progress — from your first past question to the morning of the exam."
          />

          <div className="mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-6">
            {cards.map((card, index) => (
              <article
                key={card.title}
                className={
                  index < 3
                    ? "rounded-2xl bg-card p-5 lg:col-span-2"
                    : "rounded-2xl bg-card p-5 md:col-span-2 lg:col-span-3"
                }
              >
                <h3 className="font-display text-lg font-bold text-foreground">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{card.copy}</p>
              </article>
            ))}

            <Link
              to="/pricing"
              className="group rounded-2xl bg-card p-5 transition-colors hover:bg-secondary md:col-span-2 lg:col-span-3"
            >
              <h3 className="flex items-center justify-between gap-3 font-display text-lg font-bold text-foreground">
                Premium Access
                <ArrowUpRight
                  className="size-5 shrink-0 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Unlock the full question bank, unlimited mocks and detailed performance insights.
                <span className="ml-1 font-semibold text-primary">See plans</span>
              </p>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
