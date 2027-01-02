import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

type TestCard = {
  title: string;
  description: string;
  badge: string;
  to: "/practice" | "/exams" | "/leaderboard";
  search?: { q?: string };
  tileClass: string;
};

const tests: TestCard[] = [
  {
    title: "CBT Simulator",
    description: "Create and set up a CBT environment to practise for any exam.",
    badge: "CBT",
    to: "/practice",
    tileClass: "bg-primary text-primary-foreground",
  },
  {
    title: "JAMB CBT Simulator",
    description: "Practise JAMB CBT with real UTME past questions in CBT format.",
    badge: "JAMB",
    to: "/exams",
    search: { q: "jamb" },
    tileClass: "bg-primary/10 text-primary",
  },
  {
    title: "WAEC CBT Practice",
    description: "Practise WASSCE objective questions across core subjects.",
    badge: "WAEC",
    to: "/exams",
    search: { q: "waec" },
    tileClass: "bg-warning/25 text-warning-foreground",
  },
  {
    title: "NECO CBT Practice",
    description: "Practise NECO objective questions across core subjects.",
    badge: "NECO",
    to: "/exams",
    search: { q: "neco" },
    tileClass: "bg-accent text-accent-foreground",
  },
  {
    title: "Post-UTME Practice",
    description: "Screen yourself with university Post-UTME questions.",
    badge: "PUTME",
    to: "/exams",
    search: { q: "post" },
    tileClass: "bg-secondary text-secondary-foreground",
  },
  {
    title: "Leaderboard",
    description: "See where you stand against other candidates this week.",
    badge: "TOP",
    to: "/leaderboard",
    tileClass: "bg-primary/10 text-primary",
  },
];

/** "Take a test" rail of quick-launch practice cards. */
export function TakeATest() {
  return (
    <section className="mt-8" aria-labelledby="take-a-test-heading">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id="take-a-test-heading" className="font-display text-lg font-bold text-foreground">
          Take a test
        </h2>
        <Link
          to="/exams"
          className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          All exams <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
        {tests.map((test) => (
          <Link
            key={test.title}
            to={test.to}
            search={test.search as never}
            className="group flex min-w-[84%] snap-start items-start gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/30 hover:bg-secondary/40 sm:min-w-0"
          >
            <span
              className={`flex size-14 shrink-0 items-center justify-center rounded-2xl font-display text-[11px] font-extrabold tracking-wide ${test.tileClass}`}
              aria-hidden="true"
            >
              {test.badge}
            </span>
            <span className="min-w-0">
              <span className="block font-display text-[15px] font-bold leading-snug text-foreground">
                {test.title}
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                {test.description}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
