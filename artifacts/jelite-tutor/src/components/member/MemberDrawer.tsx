import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Bookmark,
  BookOpenText,
  Calculator,
  ChevronDown,
  ClipboardList,
  GraduationCap,
  Handshake,
  Home,
  Languages,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  MessageSquareText,
  MonitorPlay,
  Newspaper,
  School,
  Shield,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { cn } from "@/lib/utils";

type MemberRoute =
  | "/"
  | "/dashboard"
  | "/exams"
  | "/practice"
  | "/tools"
  | "/bookmarks"
  | "/sat"
  | "/ielts"
  | "/leaderboard"
  | "/cbt-centers"
  | "/chat"
  | "/blog"
  | "/community"
  | "/schools"
  | "/pricing"
  | "/profile"
  | "/notifications";

type MemberNavLink = {
  label: string;
  to: MemberRoute;
  icon: LucideIcon;
  search?: { q?: string };
};

type MemberNavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
  to?: MemberRoute;
  links?: MemberNavLink[];
};

const memberNav: MemberNavItem[] = [
  { id: "home", label: "Home", icon: Home, to: "/" },
  {
    id: "study",
    label: "Study",
    icon: GraduationCap,
    links: [
      { label: "Past questions", to: "/exams", icon: BookOpenText },
      { label: "Custom practice", to: "/practice", icon: SlidersHorizontal },
      { label: "Study tools", to: "/tools", icon: Calculator },
      { label: "Bookmarks", to: "/bookmarks", icon: Bookmark },
      { label: "SAT prep", to: "/sat", icon: BookOpenText },
      { label: "IELTS prep", to: "/ielts", icon: Languages },
    ],
  },
  {
    id: "test",
    label: "Test",
    icon: MonitorPlay,
    links: [
      { label: "JAMB CBT practice", to: "/exams", search: { q: "jamb" }, icon: ClipboardList },
      { label: "WAEC CBT practice", to: "/exams", search: { q: "waec" }, icon: ClipboardList },
      { label: "NECO CBT practice", to: "/exams", search: { q: "neco" }, icon: ClipboardList },
      { label: "Post-UTME practice", to: "/exams", search: { q: "post" }, icon: ClipboardList },
      { label: "Custom CBT simulator", to: "/practice", icon: MonitorPlay },
      { label: "Leaderboard", to: "/leaderboard", icon: Trophy },
    ],
  },
  { id: "chat", label: "Chat", icon: MessageSquareText, to: "/chat" },
  { id: "news", label: "News", icon: Newspaper, to: "/blog" },
  {
    id: "connect",
    label: "Connect",
    icon: Users,
    links: [
      { label: "Community", to: "/community", icon: Users },
      { label: "Schools & courses", to: "/schools", icon: School },
      { label: "Notifications", to: "/notifications", icon: Bell },
    ],
  },
  {
    id: "shop",
    label: "Shop",
    icon: ShoppingBag,
    links: [
      { label: "Premium plans", to: "/pricing", icon: Sparkles },
      { label: "CBT centre locator", to: "/cbt-centers", icon: MapPin },
    ],
  },
  { id: "dash", label: "Dash", icon: LayoutDashboard, to: "/dashboard" },
];

type MemberDrawerProps = {
  open: boolean;
  onClose: () => void;
};

export function MemberDrawer({ open, onClose }: MemberDrawerProps) {
  const { user, profile, isAdmin, roles, signOut } = useAuth();
  const { settings } = useSiteSettings();
  const navigate = useNavigate();
  const location = useRouterState({ select: (state) => state.location });
  const pathname = location.pathname;
  const currentQuery =
    typeof (location.search as { q?: unknown } | undefined)?.q === "string"
      ? ((location.search as { q?: string }).q ?? "").toLowerCase()
      : "";

  const panelRef = useRef<HTMLDivElement | null>(null);
  const previousPathname = useRef(`${pathname}${currentQuery}`);

  const isLinkActive = (link: MemberNavLink) => {
    if (link.to === "/") return pathname === "/";
    if (pathname !== link.to && !pathname.startsWith(`${link.to}/`)) return false;
    if (link.search?.q !== undefined) return currentQuery === link.search.q.toLowerCase();
    if (link.to === "/exams") return currentQuery === "";
    return true;
  };

  const activeGroupId = memberNav.find((item) => item.links?.some(isLinkActive))?.id ?? null;
  const [expandedId, setExpandedId] = useState<string | null>(activeGroupId);

  const isPartner = roles.some(
    (role) => role === "agent" || role === "cbt_centre" || role === "edu_consultant",
  );

  // Open the section that owns the current page so the drawer reads as a map of where you are.
  useEffect(() => {
    if (open) setExpandedId(activeGroupId);
  }, [open, activeGroupId]);

  // Close the drawer after the route actually changes.
  useEffect(() => {
    const next = `${pathname}${currentQuery}`;
    if (previousPathname.current === next) return;
    previousPathname.current = next;
    onClose();
  }, [pathname, currentQuery, onClose]);

  useEffect(() => {
    if (!open) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => panelRef.current?.focus(), 80);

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

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [open, onClose]);

  const displayName = profile?.full_name?.trim() || user?.email || "Student";
  const handle = (profile?.student_code ?? user?.email?.split("@")[0] ?? "student").toLowerCase();
  const initials =
    displayName
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "U";
  const contactEmail = settings.contact_email || "hello@jelitetutor.ng";

  const handleSignOut = async () => {
    await signOut();
    onClose();
    navigate({ to: "/" });
  };

  const linkRowClass = (active: boolean) =>
    cn(
      "flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-semibold transition-colors",
      active ? "bg-primary/10 text-primary" : "text-foreground hover:bg-secondary",
    );

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            key="member-nav-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] bg-foreground/40 backdrop-blur-sm"
          />

          <motion.div
            key="member-nav-panel"
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Member menu"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.34, ease: [0.32, 0.72, 0, 1] }}
            className="fixed inset-y-0 left-0 z-[70] flex h-[100dvh] w-[min(100vw,24rem)] flex-col border-r border-border bg-background shadow-2xl outline-none"
          >
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
              <Link
                to="/"
                onClick={onClose}
                aria-label={`${settings.brand_name} home`}
                className="flex min-w-0 items-center"
              >
                <BrandLogo src={settings.logo_url} alt="" className="h-6" />
              </Link>
              <Button variant="ghost" size="icon" aria-label="Close member menu" onClick={onClose}>
                <X className="size-5" aria-hidden="true" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain">
              {user ? (
                <div className="flex items-center gap-3 border-b border-border px-5 py-5">
                  {profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt=""
                      className="size-11 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-sm font-bold text-primary">
                      {initials}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-base font-bold text-foreground">{displayName}</p>
                    <p className="truncate text-sm text-muted-foreground">@{handle}</p>
                  </div>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="shrink-0 rounded-full border-border font-semibold"
                  >
                    <Link to="/profile" onClick={onClose}>
                      View Profile
                    </Link>
                  </Button>
                </div>
              ) : null}

              <nav aria-label="Member menu" className="px-2 py-3">
                <ul className="flex flex-col gap-0.5">
                  {memberNav.map((item) => {
                    const Icon = item.icon;

                    if (!item.links) {
                      const active = item.to ? isLinkActive({ label: item.label, to: item.to, icon: item.icon }) : false;
                      return (
                        <li key={item.id}>
                          <Link
                            to={item.to as MemberRoute}
                            onClick={onClose}
                            aria-current={active ? "page" : undefined}
                            className={linkRowClass(active)}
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
                    const groupActive = item.links.some(isLinkActive);

                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          aria-expanded={expanded}
                          aria-controls={`member-nav-${item.id}`}
                          onClick={() => setExpandedId(expanded ? null : item.id)}
                          className={cn(
                            "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-3 text-left text-[15px] font-semibold transition-colors",
                            expanded
                              ? "bg-secondary text-primary"
                              : groupActive
                                ? "text-primary hover:bg-secondary"
                                : "text-foreground hover:bg-secondary",
                          )}
                        >
                          <span className="flex items-center gap-3">
                            <Icon
                              className={cn(
                                "size-5 shrink-0",
                                expanded || groupActive ? "text-primary" : "text-muted-foreground",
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
                              id={`member-nav-${item.id}`}
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                              className="overflow-hidden"
                            >
                              <ul className="mb-2 ml-5 flex flex-col gap-0.5 border-l border-border pl-3">
                                {item.links.map((link) => {
                                  const LinkIcon = link.icon;
                                  const active = isLinkActive(link);
                                  return (
                                    <li key={`${link.label}-${link.search?.q ?? ""}`}>
                                      <Link
                                        to={link.to}
                                        search={link.search as never}
                                        onClick={onClose}
                                        aria-current={active ? "page" : undefined}
                                        className={cn(
                                          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                                          active
                                            ? "bg-primary/10 font-semibold text-primary"
                                            : "text-foreground hover:bg-secondary",
                                        )}
                                      >
                                        <LinkIcon
                                          className={cn(
                                            "size-4 shrink-0",
                                            active ? "text-primary" : "text-muted-foreground",
                                          )}
                                          aria-hidden="true"
                                        />
                                        {link.label}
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
            </div>

            <div className="border-t border-border px-2 py-2">
              <a
                href={`mailto:${contactEmail}`}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
              >
                <Mail className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                Contact us
              </a>
              <a
                href={`mailto:${contactEmail}?subject=Support%20request`}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
              >
                <Sparkles className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                Help &amp; support
              </a>
              {isAdmin ? (
                <Link
                  to="/admin"
                  onClick={onClose}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
                >
                  <Shield className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  Admin panel
                </Link>
              ) : null}
              {isPartner ? (
                <Link
                  to="/portal"
                  onClick={onClose}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
                >
                  <Handshake className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  Partner portal
                </Link>
              ) : null}
              {user ? (
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[15px] font-semibold text-destructive transition-colors hover:bg-destructive/10"
                >
                  <LogOut className="size-5 shrink-0" aria-hidden="true" />
                  Logout @{handle}
                </button>
              ) : (
                <div className="flex gap-2 px-2 py-2">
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
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
