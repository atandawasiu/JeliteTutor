import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/layout/BrandLogo";

type AuthShellProps = {
  children: ReactNode;
};

/**
 * Minimal single-column frame shared by the login and create-account pages:
 * centered wordmark, a bordered card for the form, and nothing competing with it.
 */
export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="hero-wash">
      <div className="mx-auto flex min-h-screen w-full max-w-lg flex-col items-center px-4 pb-10 pt-7 sm:justify-center sm:pt-10">
        <Link to="/" className="flex items-center" aria-label="Jelite Tutor home">
          <BrandLogo alt="" className="h-8 sm:h-9" />
        </Link>

        <div className="mt-5 w-full rounded-3xl border border-border bg-card px-6 pb-8 pt-8 shadow-sm sm:px-8 sm:pb-9">
          {children}
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Jelite Tutor. Built for exam success.
        </p>
      </div>
    </div>
  );
}
