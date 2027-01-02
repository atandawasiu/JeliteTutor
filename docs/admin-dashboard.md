# Jelite Tutor Admin Dashboard — technical specification

## 1. Overview

The admin console lives at `/admin` and is a self-contained workspace (the public header and footer are hidden there). It pairs Supabase Auth with row-level security so that every action is authorised by the database, not by the browser.

Core capabilities:

| Area | What the admin can do |
| --- | --- |
| Overview | Learner totals, signup growth chart (14/30/90 days), membership mix, newest learners, recent audit activity, role coverage, content library counts |
| Learners | Search, filter (role, plan, account status), sort, paginate, edit profiles, change plans, assign roles, suspend/restore accounts, send password resets, bulk actions, CSV export |
| Analytics | Daily signups, weekly CBT attempts, completion rate, average score, active learners (7/30 days), subject mix |
| Roles & access | Role catalogue with capability summaries, grant a role to any learner, list every elevated role holder |
| Content & site | Existing managers (questions, exams, subjects, schools, blog, announcements, testimonials, CMS blocks, newsletter, community, menu, settings, footer links) surfaced through the same navigation |
| System | Audit log viewer and health checks |

## 2. Architecture

```
src/features/admin/
├── api.ts          Supabase data access (queries + mutations + validation errors)
├── constants.ts    Roles, navigation, permission copy, migration SQL
├── format.ts       Numbers, dates, CSV export
├── hooks.ts        TanStack Query hooks (queries, mutations, optimistic invalidation, toasts)
├── types.ts        Shared domain types
├── legacy/         Existing content manager components moved out of the route file
└── components/
    ├── AdminDashboard.tsx    Shell: sidebar navigation, header, identity chip, mobile sheet
    ├── OverviewSection.tsx
    ├── UsersSection.tsx      Directory, filters, bulk actions, pagination
    ├── UserDetailSheet.tsx   Profile editor, roles, account status, activity
    ├── AnalyticsSection.tsx
    ├── RolesSection.tsx
    ├── AccountStatus.tsx     Suspend/restore dialogs + migration notice
    └── primitives.tsx        Badges, avatar, panels, skeletons, error panel
```

- **Data layer** — `api.ts` is the only module that talks to Supabase. Every mutation validates its payload before it is written and surfaces Postgres/PostgREST errors as typed errors (`SchemaUpgradeRequiredError`).
- **State** — `hooks.ts` wraps the API in TanStack Query hooks. Successful mutations invalidate the `["admin"]` query family so overview, directory and roles stay consistent. Toasts are raised centrally.
- **Route** — `src/routes/admin.tsx` is a thin shell that wraps the dashboard in `RequireAuth requireAdmin` and passes the legacy content managers as section panels.
- **Auth** — `src/hooks/useAuth.tsx` loads roles from `user_roles`, merges the `app_metadata.role` fallback, derives `isAdmin`, and blocks suspended accounts. Google OAuth returns through `/auth/callback`, which exchanges the code, decides where the user lands (`/admin`, `/dashboard` or `/welcome`) and toasts `Signed in as <email>`.

## 3. Data model (existing Supabase tables)

- `profiles` — one row per learner; the dashboard edits `full_name`, `email`, `whatsapp`, `country`, `state`, `target_school`, `target_course`, `daily_goal_minutes`, `plan`, `onboarded`.
- `user_roles` — role assignments (`admin`, `contributor`, `student`, `agent`, `cbt_centre`, `edu_consultant`).
- `attempts` — CBT attempts (`score` is a percentage); used for activity counts, averages, completion rate and subject mix.
- `user_points`, `user_badges` — reward totals in the learner detail sheet.
- `audit_logs` — trigger-written change history plus admin intents logged from the dashboard.
- `content_blocks`, `questions`, `exams`, `subjects`, `schools`, `blog_posts`, `newsletter_subscribers`, `site_settings`, `footer_links`, `site_menu_*` — content counts and the existing managers.

### Account status migration

Suspension uses three optional columns on `profiles`:

```sql
account_status text not null default 'active' check (account_status in ('active', 'suspended')),
suspended_at timestamptz,
suspended_reason text
```

Run `supabase/migrations/20270102000000_admin_dashboard_account_status.sql` once. The migration also adds admin policies for `profiles`, `user_roles` and `audit_logs`, a trigger that protects the last administrator and blocks self-demotion, and an `is_account_active(uid)` helper for RLS.

Until the migration is applied the dashboard still works: the directory shows every learner as active and the suspend controls are disabled behind an inline notice with a copyable SQL block.

## 4. Security model

- **Authorisation is enforced by RLS.** The browser never uses a service-role key. If a policy denies an action the mutation fails and the error is shown in a toast.
- **Client-side guard rails** (defence in depth, mirrored in the SQL trigger): you cannot remove your own admin role, and the last administrator cannot be demoted.
- **Suspension** sets `account_status = 'suspended'`. `AuthProvider` and the login/callback routes sign the learner out and show a notice; a database-level block can be added by referencing `is_account_active(auth.uid())` in RLS policies.
- **Not possible from the browser**: deleting auth users or banning them in Supabase Auth. Those require the service role and belong in a server-side function/edge function.
- **Input validation**: email format, daily-goal range, and an allowlist of writable profile fields are validated before writes.

## 5. How to add a section

1. Add an entry to `ADMIN_NAV` in `src/features/admin/constants.ts` (id, label, description, icon, group).
2. If it needs data, add a function in `api.ts` and a hook in `hooks.ts`.
3. Build the section component under `components/` and render it in `AdminDashboard.tsx`, or pass it as a `panels` entry from `src/routes/admin.tsx` for content managers.
