import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StudyConsole } from "@/components/landing/StudyConsole";

const assurances = ["Free to start", "No download needed", "Works on phone & laptop"] as const;

export function LandingHero() {
  return (
    <section className="hero-wash relative overflow-hidden border-b border-border">
      <div className="mx-auto grid max-w-7xl gap-14 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-12 lg:px-8 lg:pb-24 lg:pt-20">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/80 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            Jelite Tutor · Exam preparation
          </p>

          <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-foreground text-balance sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05]">
            One platform for your <span className="text-primary">examination preparation.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Practise JAMB, Post-UTME, WAEC, NECO and NABTEB past questions with worked answers,
            AI explanations, timed CBT mocks and a score tracker that shows you exactly what to fix.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 rounded-xl px-6 text-base font-semibold shadow-hero">
              <Link to="/signup">
                Start practising free <ArrowRight />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 rounded-xl bg-background/70 px-6 text-base font-semibold"
            >
              <Link to="/exams">Browse exams</Link>
            </Button>
          </div>

          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2">
            {assurances.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <StudyConsole />
      </div>
    </section>
  );
}
