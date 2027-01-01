import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Facebook,
  Instagram,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Twitter,
  Youtube,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { toast } from "sonner";
import jeliteTutorLogo from "@/assets/jelite-tutor-logo.png";

type FooterColumn = {
  title: string;
  links: { id?: string; label: string; url: string }[];
};

const FALLBACK_COLUMNS: FooterColumn[] = [
  {
    title: "Explore",
    links: [
      { label: "Browse exams", url: "/exams" },
      { label: "Practice CBT", url: "/practice" },
      { label: "Student tools", url: "/tools" },
      { label: "Leaderboard", url: "/leaderboard" },
    ],
  },
  {
    title: "Learn",
    links: [
      { label: "Blog & updates", url: "/blog" },
      { label: "Community", url: "/community" },
      { label: "Bookmarks", url: "/bookmarks" },
      { label: "Pricing", url: "/pricing" },
    ],
  },
  {
    title: "Partners",
    links: [
      { label: "School directory", url: "/schools" },
      { label: "CBT centres", url: "/cbt-centers" },
      { label: "Partner portal", url: "/portal" },
      { label: "Create account", url: "/signup" },
    ],
  },
];

export function Footer() {
  const { settings, footerLinks } = useSiteSettings();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const columns = useMemo<FooterColumn[]>(() => {
    const map = new Map<string, { id: string; label: string; url: string }[]>();
    for (const link of footerLinks) {
      const arr = map.get(link.column_title) ?? [];
      arr.push({ id: link.id, label: link.label, url: link.url });
      map.set(link.column_title, arr);
    }
    if (map.size === 0) return FALLBACK_COLUMNS;
    return Array.from(map.entries()).map(([title, links]) => ({ title, links }));
  }, [footerLinks]);

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    const payload = { email: email.trim().toLowerCase() };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from("newsletter_subscribers") as any).upsert(payload, { onConflict: "email" });
    setSubmitting(false);
    if (error) {
      if (error.code === "23505") toast.info("You're already subscribed.");
      else toast.error("Couldn't subscribe — please try again.");
      return;
    }
    toast.success("Subscribed. You'll get study tips and exam updates.");
    setEmail("");
  };

  const socials = [
    { icon: Facebook, href: settings.social_facebook, label: "Facebook" },
    { icon: Twitter, href: settings.social_twitter, label: "X (Twitter)" },
    { icon: Instagram, href: settings.social_instagram, label: "Instagram" },
    { icon: Youtube, href: settings.social_youtube, label: "YouTube" },
    { icon: Linkedin, href: settings.social_linkedin, label: "LinkedIn" },
    { icon: MessageCircle, href: settings.social_whatsapp, label: "WhatsApp" },
  ].filter((s) => s.href && s.href.trim() !== "");

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div>
            <Link to="/" className="flex w-fit items-center gap-2">
              <img
                src={settings.logo_url || jeliteTutorLogo}
                alt={settings.brand_name}
                className="size-9 rounded-lg object-contain"
              />
              <span className="font-display text-xl font-bold text-foreground">{settings.brand_name}</span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              {settings.footer_about}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild className="rounded-xl font-semibold">
                <Link to="/signup">
                  Start free <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="outline" className="rounded-xl font-semibold">
                <Link to="/exams">Browse exams</Link>
              </Button>
            </div>

            <dl className="mt-8 grid gap-2.5 text-sm text-muted-foreground">
              {settings.contact_email && (
                <div className="flex items-center gap-2.5">
                  <dt className="sr-only">Email</dt>
                  <Mail className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  <dd>
                    <a href={`mailto:${settings.contact_email}`} className="hover:text-primary">
                      {settings.contact_email}
                    </a>
                  </dd>
                </div>
              )}
              {settings.contact_phone && (
                <div className="flex items-center gap-2.5">
                  <dt className="sr-only">Phone</dt>
                  <Phone className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  <dd>
                    <a href={`tel:${settings.contact_phone.replace(/\s/g, "")}`} className="hover:text-primary">
                      {settings.contact_phone}
                    </a>
                  </dd>
                </div>
              )}
              {settings.contact_address && (
                <div className="flex items-center gap-2.5">
                  <dt className="sr-only">Address</dt>
                  <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  <dd>{settings.contact_address}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="rounded-2xl border border-border bg-secondary/50 p-6 sm:p-8">
            <h2 className="font-display text-lg font-bold text-foreground">Stay ahead of every exam</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Exam updates, study tips and admission news, sent to your inbox.
            </p>
            <form onSubmit={subscribe} className="mt-4 flex flex-col gap-2 sm:flex-row">
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address
              </label>
              <Input
                id="footer-newsletter-email"
                type="email"
                required
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 bg-background"
              />
              <Button type="submit" disabled={submitting} className="font-semibold">
                {submitting ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="size-4" aria-hidden="true" />
                )}
                Subscribe
              </Button>
            </form>
          </div>
        </div>

        <nav aria-label="Footer" className="mt-12 border-t border-border pt-10">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="font-display text-xs font-bold uppercase tracking-[0.18em] text-foreground">
                  {column.title}
                </h3>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {column.links.map((link) => (
                    <li key={link.id ?? link.url}>
                      <Link
                        to={link.url}
                        className="text-sm text-muted-foreground transition-colors hover:text-primary"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        <div className="mt-10 flex flex-col gap-6 border-t border-border pt-8 lg:flex-row lg:items-center lg:justify-between">
          {socials.length > 0 ? (
            <ul className="flex items-center gap-2">
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href!}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                  >
                    <social.icon className="size-4" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <span />
          )}

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <Link to="/terms" className="hover:text-primary">
              Terms of use
            </Link>
            <Link to="/privacy" className="hover:text-primary">
              Privacy policy
            </Link>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {settings.copyright_text.replace(/^©\s*/, "")}</p>
          <p>{settings.legal_tagline}</p>
        </div>
      </div>
    </footer>
  );
}
