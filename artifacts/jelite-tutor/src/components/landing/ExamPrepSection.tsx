import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { SectionHeading } from "@/components/landing/SectionHeading";

const exams = [
  {
    name: "JAMB UTME",
    copy: "Practise JAMB past questions, timed CBT tests and key preparation resources.",
  },
  {
    name: "Post-UTME",
    copy: "Prepare for your school of choice with relevant past questions and CBT practice.",
  },
  {
    name: "WAEC / WASSCE",
    copy: "Study objective and theory questions across your subjects.",
  },
  {
    name: "NECO",
    copy: "Practise NECO questions and review answers and explanations.",
  },
  {
    name: "NABTEB",
    copy: "Prepare subject by subject with NABTEB past questions and answers.",
  },
];

export function ExamPrepSection() {
  return (
    <section className="bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <SectionHeading
          eyebrow="Examination preparation"
          title="Every major exam, covered."
          lead="Choose your exam and start practising the subjects that count — with answers and explanations for every question."
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exams.map((exam) => (
            <Link
              key={exam.name}
              to="/exams"
              className="group rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Check className="size-4" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-xl font-bold text-foreground">{exam.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{exam.copy}</p>
            </Link>
          ))}

          <div className="flex flex-col rounded-2xl border border-primary/20 bg-accent p-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-foreground/75">
              Also available
            </p>
            <h3 className="mt-3 font-display text-xl font-bold text-accent-foreground">
              International exams
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-accent-foreground/85">
              IELTS, SAT, GRE, TOEFL, GMAT and KCSE — practised with the same tools as your
              Nigerian exams.
            </p>
            <Link
              to="/exams"
              className="mt-4 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-accent-foreground underline-offset-4 hover:underline"
            >
              See all exams
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
