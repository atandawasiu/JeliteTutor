const pillars = [
  {
    figure: "50,000+",
    label: "Questions & answers",
    copy: "Practise JAMB, Post-UTME, WAEC, NECO and NABTEB past questions with worked answers and explanations.",
  },
  {
    figure: "0",
    label: "Installs needed",
    copy: "Jelite Tutor runs in your browser, so you can start on any phone, tablet or laptop in seconds.",
  },
  {
    figure: "AI",
    label: "Smarter learning",
    copy: "AI-powered explanations show the reasoning behind every answer, so you learn from each attempt.",
  },
  {
    figure: "24/7",
    label: "Academic guidance",
    copy: "Ask the AI counsellor about admission requirements, course choices and career paths at any time.",
  },
];

export function StatPillars() {
  return (
    <section aria-labelledby="pillars-heading" className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 sm:py-16 lg:px-8">
        <h2 id="pillars-heading" className="sr-only">
          What you get with Jelite Tutor
        </h2>
        <div className="grid divide-y divide-border sm:grid-cols-2 sm:gap-x-10 sm:gap-y-12 sm:divide-y-0 lg:grid-cols-4">
          {pillars.map((pillar) => (
            <div key={pillar.label} className="py-9 sm:py-0">
              <p className="font-display text-4xl font-extrabold tracking-tight text-primary sm:text-5xl">
                {pillar.figure}
              </p>
              <h3 className="mt-2 font-display text-xl font-bold text-foreground">{pillar.label}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pillar.copy}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
