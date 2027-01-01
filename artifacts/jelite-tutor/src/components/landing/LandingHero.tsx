import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StudyConsole } from "@/components/landing/StudyConsole";

const assurances = ["Free to start", "No download needed", "Works on phone, laptop & TV"] as const;

const easeOut = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.04 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: easeOut } },
};

export function LandingHero() {
  const reduceMotion = useReducedMotion();
  const entrance = reduceMotion ? { initial: false as const } : { initial: "hidden" as const };

  return (
    <section className="hero-wash relative overflow-hidden border-b border-border">
      <div className="mx-auto grid max-w-7xl gap-14 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-12 lg:px-8 lg:pb-24 lg:pt-20">
        <motion.div variants={container} animate="show" {...entrance}>
          <motion.p
            variants={rise}
            className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/80 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-primary"
          >
            <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            Jelite Tutor · Exam preparation
          </motion.p>

          <motion.h1
            variants={rise}
            className="mt-5 font-display text-4xl font-extrabold tracking-tight text-foreground text-balance sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05]"
          >
            One platform for your <span className="text-primary">examination preparation.</span>
          </motion.h1>

          <motion.p
            variants={rise}
            className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            Practise JAMB, Post-UTME, WAEC, NECO and NABTEB past questions with worked answers,
            AI explanations, timed CBT mocks and a score tracker that shows you exactly what to fix.
          </motion.p>

          <motion.div variants={rise} className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 rounded-xl px-6 text-base font-semibold shadow-hero">
              <Link to="/signup">
                Start practising free <ArrowRight aria-hidden="true" />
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
          </motion.div>

          <motion.ul variants={rise} className="mt-7 flex flex-wrap gap-x-6 gap-y-2">
            {assurances.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />
                {item}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        <motion.div
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          {...(reduceMotion
            ? {}
            : { initial: { opacity: 0, y: 28 }, transition: { duration: 0.7, delay: 0.18, ease: easeOut } })}
        >
          <StudyConsole />
        </motion.div>
      </div>
    </section>
  );
}
