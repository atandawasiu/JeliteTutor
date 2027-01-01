import { Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useRef, useState } from "react";
import {
  Award,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Shield,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { NotificationBell } from "@/components/NotificationBell";
import { ThemeToggle } from "@/components/ThemeToggle";
import { DesktopNav } from "@/components/layout/DesktopNav";
import { MobileNav } from "@/components/layout/MobileNav";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import jeliteTutorLogo from "@/assets/jelite-tutor-logo.png";

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileFocusSearch, setMobileFocusSearch] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { user, profile, isAdmin, roles, signOut } = useAuth();
  const { settings } = useSiteSettings();
  const navigate = useNavigate();
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const isPartner = roles.some(
    (role) => role === "agent" || role === "cbt_centre" || role === "edu_consultant",
  );

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  const openMobile = (focusSearch: boolean) => {
    setMobileFocusSearch(focusSearch);
    setMobileOpen(true);
  };

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = search.trim();
    if (!trimmed) return;
    navigate({ to: "/exams", search: { q: trimmed } as never });
    setSearch("");
    setSearchOpen(false);
  };

  const announcement = settings.header_announcement?.trim();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-xl">
      {announcement ? (
        <div className="hidden border-b border-border/50 bg-secondary/40 lg:block">
          <div className="mx-auto flex h-8 max-w-7xl items-center justify-between gap-6 px-4 text-xs text-muted-foreground sm:px-6 lg:px-8">
            <span className="truncate">{announcement}</span>
            <div className="flex shrink-0 items-center gap-4">
              <Link to="/leaderboard" className="hover:text-primary">
                Leaderboard
              </Link>
              <Link to="/pricing" className="hover:text-primary">
                Premium
              </Link>
              <Link to="/community" className="hover:text-primary">
                Community
              </Link>
              <Link to="/blog" className="hover:text-primary">
                News
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8 3xl:h-20">
        <Link to="/" className="flex shrink-0 items-center gap-2" aria-label={`${settings.brand_name} home`}>
          <img
            src={settings.logo_url || jeliteTutorLogo}
            alt=""
            className="size-9 rounded-lg object-contain 3xl:size-11"
          />
          <span className="font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">
            {settings.brand_name}
          </span>
        </Link>

        <DesktopNav className="hidden flex-1 justify-center xl:flex" />

        <div className="hidden items-center gap-1 xl:flex">
          <div className="relative">
            {searchOpen ? (
              <form onSubmit={submitSearch} role="search" className="flex items-center">
                <label htmlFor="header-search" className="sr-only">
                  Search exams, schools and news
                </label>
                <Input
                  ref={searchInputRef}
                  id="header-search"
                  autoFocus
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  onBlur={() => {
                    if (!search) setSearchOpen(false);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      setSearch("");
                      setSearchOpen(false);
                    }
                  }}
                  placeholder="Search exams, schools, news…"
                  className="h-9 w-56"
                />
              </form>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSearchOpen(true)}
                aria-label="Search exams, schools and news"
              >
                <Search className="size-4.5" aria-hidden="true" />
              </Button>
            )}
          </div>

          <ThemeToggle />

          {user ? (
            <>
              <NotificationBell />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-2">
                    <span className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                      {(profile?.full_name?.[0] ?? user.email?.[0] ?? "U").toUpperCase()}
                    </span>
                    <span className="max-w-[120px] truncate">
                      {profile?.full_name ?? user.email}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard" className="gap-2">
                      <LayoutDashboard className="size-4" aria-hidden="true" /> Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/profile" className="gap-2">
                      <Users className="size-4" aria-hidden="true" /> My Profile
                    </Link>
                  </DropdownMenuItem>
                  {isPartner ? (
                    <DropdownMenuItem asChild>
                      <Link to="/portal" className="gap-2">
                        <Award className="size-4" aria-hidden="true" /> Partner Portal
                      </Link>
                    </DropdownMenuItem>
                  ) : null}
                  {isAdmin ? (
                    <DropdownMenuItem asChild>
                      <Link to="/admin" className="gap-2">
                        <Shield className="size-4" aria-hidden="true" /> Admin Panel
                      </Link>
                    </DropdownMenuItem>
                  ) : null}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => void signOut()} className="gap-2 text-destructive">
                    <LogOut className="size-4" aria-hidden="true" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/login">Log in</Link>
              </Button>
              <Button asChild size="sm" className="font-semibold">
                <Link to="/signup">Get started free</Link>
              </Button>
            </>
          )}
        </div>

        <div className="ml-auto flex items-center gap-0.5 xl:hidden">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Search exams, schools and news"
            onClick={() => openMobile(true)}
          >
            <Search className="size-5" aria-hidden="true" />
          </Button>
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            onClick={() => openMobile(false)}
          >
            <Menu className="size-5" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <MobileNav open={mobileOpen} focusSearch={mobileFocusSearch} onClose={closeMobile} />
    </header>
  );
}
