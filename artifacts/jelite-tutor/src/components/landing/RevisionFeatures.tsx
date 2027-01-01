import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Bookmark, LineChart, ListChecks, MessagesSquare, Timer, Trophy } from "lucide-react";
import { SectionHeading } from "@/components/landing/SectionHeading";

const features = [
  {
    icon: Timer,
    title: "Timed CBT mocks",
    copy: "Sit full-length papers against the clock in an interface that mirrors the real CBT exam hall, then review every answer.",
    to: "/practice",
  },
  {
    icon: ListChecks,
    title: "Practice by subject & topic",
    copy: "Build a custom session — choose the exam, the subject and the number of questions you want to attempt.",
    to: "/exams",
  },
  {
    icon: LineChart,
    title: "Performance review",
    copy: "See your score history, accuracy by subject and the topics that need more attention before exam day.",
    to: "/dashboard",
  },
  {
    icon: Bookmark,
    title: "Search & bookmarks",
    copy: "Search questions by keyword and save the difficult ones for a second look when you revise.",
    to: "/bookmarks",
  },
  {
    icon: Trophy,
    title: "Leaderboard & streaks",
    copy: "Stay consistent with daily practice, climb the leaderboard and keep your study streak alive.",
    to: "/leaderboard",
  },
  {
    icon: MessagesSquare,
    title: "Community answers",
    copy: "Ask questions in the community and learn from how other candidates think through tricky topics.",
    to: "/community",
  },
] as const;

export function RevisionFeatures() {
  return (
    <section className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <SectionHeading
          eyebrow="Built for revision"
          title={
            <>
              Everything you need to <span className="text-primary">revise properly.</span>
            </>
          }
          lead="Practical features that turn practice into progress, so you always know what to study next."
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Link
              key={feature.title}
              to={feature.to}
              className="group flex flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <feature.icon className="size-5" aria-hidden="true" />
                </span>
                <ArrowUpRight
                  className="size-5 text-muted-foreground/60 transition-colors group-hover:text-primary"
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-5 font-display text-lg font-bold text-foreground">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.copy}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
