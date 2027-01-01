import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/landing/SectionHeading";

const items = [
  {
    title: "JAMB & school updates",
    copy: "Follow important JAMB developments, admission news and updates from your schools of choice — and join the conversation in the comments on each post.",
    linkLabel: "Read updates",
    to: "/blog",
  },
  {
    title: "Ask academic questions",
    copy: "Post a question in the community and get answers from other candidates, tutors and mentors who have been there.",
    linkLabel: "Visit the community",
    to: "/community",
  },
  {
    title: "Study community",
    copy: "Join discussion threads, share study tips and see how other students are preparing for the same exams.",
    linkLabel: "Browse discussions",
    to: "/community",
  },
  {
    title: "School directory",
    copy: "Explore Nigerian schools and find the details you need to make confident choices about where to apply.",
    linkLabel: "Explore schools",
    to: "/schools",
  },
] as const;

export function StayConnectedSection() {
  return (
    <section className="border-y border-border bg-secondary/60">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <SectionHeading
          align="center"
          eyebrow="Stay connected"
          title="More than a question bank."
          lead="Some things are better in the company of other candidates. These features keep you close to the news, the schools and the people who are preparing alongside you."
        />

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <article key={item.title} className="flex flex-col rounded-2xl border border-border bg-card p-6 sm:p-7">
              <h3 className="font-display text-xl font-bold text-foreground">{item.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                {item.copy}
              </p>
              <Link
                to={item.to}
                className="group mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary"
              >
                {item.linkLabel}
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
