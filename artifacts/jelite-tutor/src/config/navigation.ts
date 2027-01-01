import {
  Bookmark,
  BookOpenText,
  Calculator,
  ClipboardList,
  FileText,
  GraduationCap,
  Handshake,
  Home,
  Languages,
  LayoutDashboard,
  MapPin,
  MessageSquareText,
  MonitorPlay,
  Newspaper,
  School,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";

export type AppRoute =
  | "/"
  | "/exams"
  | "/practice"
  | "/tools"
  | "/sat"
  | "/ielts"
  | "/bookmarks"
  | "/leaderboard"
  | "/cbt-centers"
  | "/chat"
  | "/blog"
  | "/community"
  | "/schools"
  | "/portal"
  | "/pricing"
  | "/dashboard";

export type NavSearch = { q?: string };

export type NavLink = {
  label: string;
  description: string;
  to: AppRoute;
  icon: LucideIcon;
  search?: NavSearch;
};

export type NavItem = {
  id: string;
  label: string;
  to: AppRoute;
  icon: LucideIcon;
  links?: NavLink[];
  /** Heading shown above the dropdown links on desktop. */
  menuLabel?: string;
  /** Path prefixes that highlight this item. Defaults to `[to]`. */
  activeOn?: string[];
};

/** Single source of truth for the primary navigation on every screen size. */
export const primaryNav: NavItem[] = [
  { id: "home", label: "Home", to: "/", icon: Home },
  {
    id: "study",
    label: "Study",
    to: "/exams",
    icon: GraduationCap,
    menuLabel: "Study hub",
    activeOn: ["/exams", "/practice", "/tools", "/sat", "/ielts", "/bookmarks"],
    links: [
      {
        label: "Past questions",
        description: "JAMB, WAEC, NECO and Post-UTME by subject",
        to: "/exams",
        icon: BookOpenText,
      },
      {
        label: "Custom practice",
        description: "Build a timed practice set your way",
        to: "/practice",
        icon: SlidersHorizontal,
      },
      {
        label: "Study tools",
        description: "Aggregate, JAMB score and GPA calculators",
        to: "/tools",
        icon: Calculator,
      },
      {
        label: "SAT prep",
        description: "Digital SAT reading, writing and math",
        to: "/sat",
        icon: FileText,
      },
      {
        label: "IELTS prep",
        description: "Listening, reading, writing and speaking",
        to: "/ielts",
        icon: Languages,
      },
      {
        label: "Bookmarks",
        description: "Questions you saved for revision",
        to: "/bookmarks",
        icon: Bookmark,
      },
    ],
  },
  {
    id: "test",
    label: "Test",
    to: "/exams",
    icon: MonitorPlay,
    menuLabel: "CBT & mock tests",
    activeOn: ["/cbt", "/leaderboard", "/cbt-centers"],
    links: [
      {
        label: "JAMB CBT practice",
        description: "Timed UTME questions, marked like the real exam",
        to: "/exams",
        icon: ClipboardList,
        search: { q: "jamb" },
      },
      {
        label: "WAEC CBT practice",
        description: "WASSCE objectives across core subjects",
        to: "/exams",
        icon: ClipboardList,
        search: { q: "waec" },
      },
      {
        label: "NECO CBT practice",
        description: "NECO objectives across core subjects",
        to: "/exams",
        icon: ClipboardList,
        search: { q: "neco" },
      },
      {
        label: "Post-UTME practice",
        description: "University screening questions by school",
        to: "/exams",
        icon: ClipboardList,
        search: { q: "post" },
      },
      {
        label: "Leaderboard",
        description: "See where you stand against other candidates",
        to: "/leaderboard",
        icon: Trophy,
      },
      {
        label: "CBT centre locator",
        description: "Find accredited test centres near you",
        to: "/cbt-centers",
        icon: MapPin,
      },
    ],
  },
  { id: "chat", label: "Chat", to: "/chat", icon: MessageSquareText },
  { id: "news", label: "News", to: "/blog", icon: Newspaper },
  {
    id: "connect",
    label: "Connect",
    to: "/community",
    icon: Users,
    menuLabel: "Connect & partners",
    links: [
      {
        label: "Community Q&A",
        description: "Ask questions and help other candidates",
        to: "/community",
        icon: MessageSquareText,
      },
      {
        label: "Schools directory",
        description: "Institutions, courses and entry requirements",
        to: "/schools",
        icon: School,
      },
      {
        label: "Partner portal",
        description: "For schools, CBT centres and consultants",
        to: "/portal",
        icon: Handshake,
      },
    ],
  },
  { id: "premium", label: "Premium", to: "/pricing", icon: Sparkles },
  { id: "dashboard", label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
];

export function isRouteActive(pathname: string, to: string): boolean {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function isNavItemActive(pathname: string, item: NavItem): boolean {
  const prefixes = item.activeOn ?? [item.to];
  return prefixes.some((prefix) => isRouteActive(pathname, prefix));
}
