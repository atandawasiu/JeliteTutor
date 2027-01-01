import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  Handshake,
  Search,
  Shield,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isNavItemActive, primaryNav } from "@/config/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { cn } from "@/lib/utils";
import jeliteTutorLogo from "@/assets/jelite-tutor-logo.png";

type MobileNavProps = {
  open: boolean;
  focusSearch: boolean;
  onClose: () => void;
};

export function MobileNav({ open, focusSearch, onClose }: MobileNavProps) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { user, profile, isAdmin, roles, signOut } = useAuth();
  const { settings } = useSiteSettings();
  const navigate = useNavigate();

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const panelRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const previousPathname = useRef(pathname);

  const isPartner = roles.some(
    (role) => role === "agent" || role === "cbt_centre" || role === "edu_consultant",
  );

  // Open the section that owns the current page so the drawer reads as a map of where you are.
  useEffect(() => {
    if (!open) return;
    const current = primaryNav.find(
      (item) => item.links && isNavItemActive(pathname, item),
    );
    setExpandedId(current?.id ?? null);
  }, [open, pathname]);

  // Close the drawer after the route actually changes.
  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    onClose();
  }, [pathname, onClose]);

  useEffect(() => {
    if (!open) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      if (focusSearch) searchRef.current?.focus();
      else panelRef.current?.focus();
    }, 80);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;

      const focusables = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);

      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const desktopQuery = window.matchMedia("(min-width: 1280px)");
    const handleViewportChange = () => {
      if (desktopQuery.matches) onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    desktopQuery.addEventListener("change", handleViewportChange);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      desktopQuery.removeEventListener("change", handleViewportChange);
      previousFocus?.focus?.();
    };
  }, [open, focusSearch, onClose]);

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    navigate({ to: "/exams", search: { q: trimmed } as never });
    setQuery("");
    onClose();
  };

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            key="nav-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] bg-foreground/40 backdrop-blur-sm xl:hidden"
          />

          <motion.div
            key="nav-panel"
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.34, ease: [0.32, 0.72, 0, 1] }}
            className="fixed inset-y-0 right-0 z-[70] flex h-[100dvh] w-[min(100vw,24rem)] flex-col border-l border-border bg-background shadow-2xl outline-none xl:hidden"
          >
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
              <Link to="/" onClick={onClose} className="flex min-w-0 items-center gap-2">
                <img
                  src={settings.logo_url || jeliteTutorLogo}
                  alt={settings.brand_name}
                  className="size-9 shrink-0 rounded-lg object-contain"
                />
                <span className="truncate font-display text-lg font-bold text-foreground">
                  {settings.brand_name}
                </span>
              </Link>
              <Button variant="ghost" size="icon" aria-label="Close menu" onClick={onClose}>
                <X className="size-5" aria-hidden="true" />
              </Button>
            </div>

            <div className="border-b border-border px-4 py-4">
              {user ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                      {(profile?.full_name?.[0] ?? user.email?.[0] ?? "U").toUpperCase()}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-foreground">
                        {profile?.full_name ?? "Your account"}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="shrink-0 rounded-full"
                    onClick={() => {
                      void signOut();
                      onClose();
                    }}
                  >
                    Sign out
                  </Button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Button asChild variant="outline" className="h-10 flex-1 rounded-full">
                    <Link to="/login" onClick={onClose}>
                      Log in
                    </Link>
                  </Button>
                  <Button asChild className="h-10 flex-1 rounded-full">
                    <Link to="/signup" onClick={onClose}>
                      Sign up
                    </Link>
                  </Button>
                </div>
              )}
            </div>

            <div className="border-b border-border px-4 py-3">
              <form role="search" onSubmit={submitSearch}>
                <label htmlFor="mobile-nav-search" className="sr-only">
                  Search exams, schools and news
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    ref={searchRef}
                    id="mobile-nav-search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search exams, schools, news…"
                    className="h-11 rounded-xl border-transparent bg-secondary pl-9 text-base focus-visible:bg-background sm:text-sm"
                  />
                </div>
              </form>
            </div>

            <nav aria-label="Mobile primary" className="flex-1 overflow-y-auto overscroll-contain px-3 py-2">
              <ul className="flex flex-col">
                {primaryNav.map((item) => {
                  const active = isNavItemActive(pathname, item);
                  const Icon = item.icon;

                  if (!item.links) {
                    return (
                      <li key={item.id} className="border-b border-border/60 last:border-b-0">
                        <Link
                          to={item.to}
                          onClick={onClose}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center gap-3 rounded-xl px-3 py-3.5 text-[15px] font-semibold transition-colors",
                            active ? "bg-secondary text-primary" : "text-foreground hover:bg-secondary",
                          )}
                        >
                          <Icon
                            className={cn("size-5 shrink-0", active ? "text-primary" : "text-muted-foreground")}
                            aria-hidden="true"
                          />
                          {item.label}
                        </Link>
                      </li>
                    );
                  }

                  const expanded = expandedId === item.id;

                  return (
                    <li key={item.id} className="border-b border-border/60 last:border-b-0">
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={`mobile-nav-${item.id}`}
                        onClick={() => setExpandedId(expanded ? null : item.id)}
                        className={cn(
                          "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-3.5 text-left text-[15px] font-semibold transition-colors",
                          expanded || active ? "text-primary" : "text-foreground hover:bg-secondary",
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <Icon
                            className={cn(
                              "size-5 shrink-0",
                              expanded || active ? "text-primary" : "text-muted-foreground",
                            )}
                            aria-hidden="true"
                          />
                          {item.label}
                        </span>
                        <ChevronDown
                          className={cn(
                            "size-4 shrink-0 text-muted-foreground transition-transform duration-300",
                            expanded && "rotate-180",
                          )}
                          aria-hidden="true"
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {expanded ? (
                          <motion.div
                            key={`${item.id}-links`}
                            id={`mobile-nav-${item.id}`}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <ul className="mb-2 ml-6 flex flex-col gap-0.5 border-l border-border pl-3">
                              {item.links.map((link) => {
                                const LinkIcon = link.icon;
                                return (
                                  <li key={link.label}>
                                    <Link
                                      to={link.to}
                                      search={link.search as never}
                                      onClick={onClose}
                                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-secondary"
                                    >
                                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                        <LinkIcon className="size-4" aria-hidden="true" />
                                      </span>
                                      <span className="min-w-0">
                                        <span className="block text-sm font-medium text-foreground">
                                          {link.label}
                                        </span>
                                        <span className="block text-xs leading-snug text-muted-foreground">
                                          {link.description}
                                        </span>
                                      </span>
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {user && (isAdmin || isPartner) ? (
              <div className="border-t border-border px-4 py-3">
                <div className="flex flex-col gap-1">
                  {isAdmin ? (
                    <Link
                      to="/admin"
                      onClick={onClose}
                      className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-foreground hover:bg-secondary"
                    >
                      <Shield className="size-4 text-primary" aria-hidden="true" />
                      Admin panel
                    </Link>
                  ) : null}
                  {isPartner ? (
                    <Link
                      to="/portal"
                      onClick={onClose}
                      className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-foreground hover:bg-secondary"
                    >
                      <Handshake className="size-4 text-primary" aria-hidden="true" />
                      Partner portal
                    </Link>
                  ) : null}
                </div>
              </div>
            ) : !user ? (
              <div className="border-t border-border px-4 py-3">
                <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
                  Free to start, no download needed. Works on phone, tablet, laptop and TV.
                </p>
              </div>
            ) : null}
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
