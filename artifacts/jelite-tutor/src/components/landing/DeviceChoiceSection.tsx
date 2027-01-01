import { Link } from "@tanstack/react-router";
import { ArrowRight, Building2, Monitor, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/landing/SectionHeading";

const options = [
  {
    icon: Smartphone,
    label: "Android & iPhone",
    title: "On your phone",
    copy: "Open Jelite Tutor in your browser and practise anywhere. Every session saves to your account, so nothing is lost between devices.",
    cta: "Start on mobile",
    to: "/signup",
    featured: true,
  },
  {
    icon: Monitor,
    label: "Laptop & desktop",
    title: "On your computer",
    copy: "The full CBT exam interface with a keyboard-friendly layout, a larger question view and detailed performance charts.",
    cta: "Try CBT practice",
    to: "/practice",
    featured: false,
  },
  {
    icon: Building2,
    label: "Schools, CBT centres & agents",
    title: "For schools & partners",
    copy: "Run practice for a class, a centre or a group of students. Partner portals are available for agents, CBT centres and education consultants.",
    cta: "Explore partner options",
    to: "/portal",
    featured: false,
  },
] as const;

export function DeviceChoiceSection() {
  return (
    <section className="bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <SectionHeading
          align="center"
          eyebrow="How to start"
          title="Choose how you study."
          lead="Jelite Tutor runs in your browser, so there is nothing to download or activate. Open it on the device in front of you and start."
        />

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {options.map((option) => (
            <article
              key={option.title}
              className={
                option.featured
                  ? "flex flex-col rounded-3xl border border-primary/40 bg-card p-6 shadow-card-hover sm:p-8"
                  : "flex flex-col rounded-3xl border border-border bg-card p-6 sm:p-8"
              }
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
                  {option.label}
                </p>
                {option.featured ? (
                  <span className="rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-primary-foreground">
                    Suggested
                  </span>
                ) : null}
              </div>

              <span className="mt-6 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <option.icon className="size-6" aria-hidden="true" />
              </span>

              <h3 className="mt-5 font-display text-2xl font-bold text-foreground">{option.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                {option.copy}
              </p>

              <Button
                asChild
                variant={option.featured ? "default" : "outline"}
                className="mt-6 h-11 w-fit rounded-xl px-5 font-semibold"
              >
                <Link to={option.to}>
                  {option.cta} <ArrowRight />
                </Link>
              </Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
