import {
  Activity,
  BarChart3,
  BookOpen,
  Building2,
  Compass,
  FileText,
  GraduationCap,
  Handshake,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  ListTree,
  Mail,
  Megaphone,
  MessagesSquare,
  Newspaper,
  PanelBottom,
  PenLine,
  Quote,
  School,
  ScrollText,
  Settings,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { AdminNavGroup, AdminRole } from "./types";

export const ROLE_ORDER: AdminRole[] = [
  "admin",
  "contributor",
  "student",
  "agent",
  "cbt_centre",
  "edu_consultant",
];

export const ROLE_META: Record<
  AdminRole,
  { label: string; summary: string; capabilities: string[]; icon: LucideIcon }
> = {
  admin: {
    label: "Administrator",
    summary: "Runs the platform end to end — learners, roles, content and settings.",
    capabilities: ["Manage learners, plans and account status", "Grant and revoke roles", "Edit all content and site settings"],
    icon: ShieldCheck,
  },
  contributor: {
    label: "Contributor",
    summary: "Builds the exam content library — questions, subjects and blog posts.",
    capabilities: ["Add and edit questions", "Manage subjects and exams", "Write blog articles"],
    icon: PenLine,
  },
  student: {
    label: "Student",
    summary: "Default learner account created for everyone who signs up.",
    capabilities: ["Take timed CBT exams", "Track scores and progress", "Earn points and badges"],
    icon: GraduationCap,
  },
  agent: {
    label: "Agent",
    summary: "Referral partner who brings learners to Jelite Tutor.",
    capabilities: ["Access the partner portal", "Share a referral link", "Follow referred learners"],
    icon: Handshake,
  },
  cbt_centre: {
    label: "CBT Centre",
    summary: "Test centre partner that hosts computer-based practice sessions.",
    capabilities: ["Access centre tools", "Manage centre details", "Support candidates on site"],
    icon: Building2,
  },
  edu_consultant: {
    label: "Education Consultant",
    summary: "Advisory partner guiding learners through exam preparation choices.",
    capabilities: ["Access consultant tools", "Advise on exam selection", "Monitor learner progress"],
    icon: Compass,
  },
};

export const PLAN_LABEL: Record<"free" | "premium", string> = {
  free: "Free plan",
  premium: "Premium",
};

export const ADMIN_NAV: AdminNavGroup[] = [
  {
    id: "workspace",
    label: "Workspace",
    items: [
      {
        id: "overview",
        label: "Overview",
        description: "Platform pulse — learners, activity and recent admin actions at a glance.",
        icon: LayoutDashboard,
      },
      {
        id: "users",
        label: "Learners",
        description: "Search, edit, grant access to and moderate every learner account.",
        icon: Users,
      },
      {
        id: "analytics",
        label: "Analytics",
        description: "Signup growth, exam activity and subject performance over time.",
        icon: BarChart3,
      },
      {
        id: "roles",
        label: "Roles & access",
        description: "Who can do what, and who holds each role across the platform.",
        icon: ShieldCheck,
      },
    ],
  },
  {
    id: "content",
    label: "Content",
    items: [
      { id: "questions", label: "Questions", description: "Review, edit and import the question bank.", icon: FileText },
      { id: "exams", label: "Exams", description: "Exam categories shown across the platform.", icon: BookOpen },
      { id: "subjects", label: "Subjects", description: "Subjects offered under each exam.", icon: Layers },
      { id: "schools", label: "Schools", description: "Institutions listed in the schools directory.", icon: School },
      { id: "blog", label: "Blog", description: "Articles, drafts and publishing status.", icon: Newspaper },
      { id: "announcements", label: "Announcements", description: "Messages shown to learners on the site.", icon: Megaphone },
      { id: "testimonials", label: "Testimonials", description: "Social proof shown on the landing page.", icon: Quote },
      { id: "cms", label: "CMS blocks", description: "Editable page blocks and section content.", icon: LayoutTemplate },
      { id: "newsletter", label: "Newsletter", description: "People subscribed to site updates.", icon: Mail },
      { id: "community", label: "Community", description: "Discussion threads and moderation.", icon: MessagesSquare },
    ],
  },
  {
    id: "site",
    label: "Site",
    items: [
      { id: "menu", label: "Site menu", description: "Navigation sections and links in the header menu.", icon: ListTree },
      { id: "site", label: "Site settings", description: "Brand, contact details and social links.", icon: Settings },
      { id: "footer", label: "Footer links", description: "Links shown in the site footer.", icon: PanelBottom },
    ],
  },
  {
    id: "system",
    label: "System",
    items: [
      { id: "audit", label: "Audit log", description: "Every change made by admins and content managers.", icon: ScrollText },
      { id: "health", label: "Health", description: "Database triggers and system checks.", icon: Activity },
    ],
  },
];

export const ADMIN_SECTION_LOOKUP = new Map(
  ADMIN_NAV.flatMap((group) => group.items.map((item) => [item.id, { ...item, group: group.label }] as const)),
);

export const BUILT_IN_SECTIONS = new Set(["overview", "users", "analytics", "roles"]);

/** One-time database upgrade that unlocks account suspension. Shown in the UI until applied. */
export const ACCOUNT_STATUS_SQL = `alter table public.profiles
  add column if not exists account_status text not null default 'active'
    check (account_status in ('active', 'suspended')),
  add column if not exists suspended_at timestamptz,
  add column if not exists suspended_reason text;

create index if not exists profiles_account_status_idx on public.profiles (account_status);

-- Admins (rows in user_roles) may update every profile
alter table public.profiles enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles' and policyname = 'Admins can update any profile'
  ) then
    create policy "Admins can update any profile"
      on public.profiles for update to authenticated
      using (public.has_role(auth.uid(), 'admin'))
      with check (public.has_role(auth.uid(), 'admin'));
  end if;
end $$;`;
