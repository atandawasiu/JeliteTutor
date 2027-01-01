import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Check, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function FinalCtaSection() {
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.error("Couldn't copy the link — you can copy it from the address bar instead.");
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-hero px-6 py-14 text-center sm:px-12 sm:py-20">
        <div aria-hidden="true" className="bg-dot-grid pointer-events-none absolute inset-0 opacity-60" />

        <div className="relative mx-auto max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-on-brand-muted">
            Ready when you are
          </p>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-on-brand text-balance sm:text-4xl lg:text-5xl">
            Ready to start studying?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-on-brand-muted sm:text-lg">
            Create a free account and prepare with past questions, answers, AI explanations and CBT
            practice for JAMB, WAEC, NECO and Post-UTME.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button
              asChild
              size="lg"
              className="h-12 rounded-xl bg-on-brand px-6 text-base font-semibold text-primary hover:bg-on-brand/90"
            >
              <Link to="/signup">
                Create free account <ArrowRight />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 rounded-xl border-on-brand/30 bg-transparent px-6 text-base font-semibold text-on-brand hover:bg-on-brand/10 hover:text-on-brand"
            >
              <Link to="/exams">Browse exams</Link>
            </Button>
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-on-brand-muted">
            <span>Know someone writing this year?</span>
            <button
              type="button"
              onClick={copyLink}
              className="inline-flex items-center gap-1.5 rounded-lg border border-on-brand/25 px-3 py-1.5 text-sm font-semibold text-on-brand transition-colors hover:bg-on-brand/10"
            >
              {copied ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <Link2 className="size-4" aria-hidden="true" />
              )}
              <span aria-live="polite">{copied ? "Link copied" : "Copy link to share"}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
