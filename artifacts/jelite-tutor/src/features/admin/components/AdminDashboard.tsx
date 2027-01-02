import { useState, type ReactNode } from "react";
import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, LogOut, Menu, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { ADMIN_NAV, ADMIN_SECTION_LOOKUP } from "../constants";
import { AnalyticsSection } from "./AnalyticsSection";
import { OverviewSection } from "./OverviewSection";
import { UserAvatar } from "./primitives";
import { RolesSection } from "./RolesSection";
import { UsersSection } from "./UsersSection";

function NavList({ active, onSelect }: { active: string; onSelect: (id: string) => void }) {
  return (
    <nav aria-label="Admin sections" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {ADMIN_NAV.map((group) => (
        <div key={group.id}>
          <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {group.label}
          </p>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === active;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                    {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function AdminDashboard({ panels }: { panels: Record<string, ReactNode> }) {
  const [section, setSection] = useState("overview");
  const [navOpen, setNavOpen] = useState(false);
  const [focusUserId, setFocusUserId] = useState<string | null>(null);
  const navigate = useNavigate();
  const client = useQueryClient();
  const { user, profile } = useAuth();
  const isFetching = useIsFetching({ queryKey: ["admin"] }) > 0;

  const meta = ADMIN_SECTION_LOOKUP.get(section) ?? ADMIN_SECTION_LOOKUP.get("overview")!;

  const refresh = () => {
    void client.invalidateQueries({ queryKey: ["admin"] });
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out of the admin console");
    navigate({ to: "/login" });
  };

  const identity = {
    fullName: profile?.full_name ?? "",
    email: user?.email ?? profile?.email ?? "",
    status: "active" as const,
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex w-full max-w-[1560px] gap-6 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-5 flex max-h-[calc(100vh-2.5rem)] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="flex flex-col gap-1.5 border-b border-border px-4 py-4">
              <BrandLogo className="h-5" alt="Jelite Tutor" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">Admin console</p>
            </div>
            <NavList active={section} onSelect={setSection} />
            <div className="space-y-0.5 border-t border-border p-3">
              <Link
                to="/"
                className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                Back to site
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </button>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <Button
                variant="outline"
                size="icon"
                className="mt-0.5 lg:hidden"
                onClick={() => setNavOpen(true)}
                aria-label="Open admin navigation"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </Button>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">{meta.group}</p>
                <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
                  {meta.label}
                </h1>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">{meta.description}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3">
                <UserAvatar user={identity} size="sm" />
                <div className="hidden leading-tight sm:block">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Signed in as</p>
                  <p className="max-w-[200px] truncate text-xs font-semibold text-foreground">
                    {identity.email || "—"}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={refresh}
                disabled={isFetching}
                aria-label="Refresh admin data"
              >
                <RefreshCw className={cn("h-3.5 w-3.5", isFetching && "animate-spin")} aria-hidden="true" />
                <span className="hidden sm:inline">Refresh</span>
              </Button>
            </div>
          </header>

          <main aria-label={`${meta.label} admin section`}>
            {section === "overview" ? (
              <OverviewSection onNavigate={setSection} />
            ) : section === "users" ? (
              <UsersSection focusUserId={focusUserId} onFocusConsumed={() => setFocusUserId(null)} />
            ) : section === "analytics" ? (
              <AnalyticsSection />
            ) : section === "roles" ? (
              <RolesSection
                onOpenUser={(userId) => {
                  setFocusUserId(userId);
                  setSection("users");
                }}
              />
            ) : (
              panels[section] ?? (
                <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
                  This section isn&apos;t available yet.
                </div>
              )
            )}
          </main>
        </div>
      </div>

      <Sheet open={navOpen} onOpenChange={setNavOpen}>
        <SheetContent side="left" className="flex w-72 flex-col gap-0 p-0 sm:max-w-xs">
          <SheetHeader className="space-y-1.5 border-b border-border px-4 py-4 text-left">
            <BrandLogo className="h-5" alt="Jelite Tutor" />
            <SheetTitle className="sr-only">Admin console navigation</SheetTitle>
            <p
              aria-hidden="true"
              className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary"
            >
              Admin console
            </p>
          </SheetHeader>
          <NavList
            active={section}
            onSelect={(id) => {
              setSection(id);
              setNavOpen(false);
            }}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
}
