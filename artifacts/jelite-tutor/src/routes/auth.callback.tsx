import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth/callback")({
  component: AuthCallbackPage,
});

function AuthCallbackPage() {
  const navigate = useNavigate();
  const [message, setMessage] = useState("Completing sign-in…");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const finish = async () => {
      const search = new URLSearchParams(window.location.search);
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const oauthError =
        search.get("error_description") ??
        search.get("error") ??
        hash.get("error_description") ??
        hash.get("error");

      if (oauthError) {
        toast.error("Google sign-in didn't finish", { description: oauthError });
        navigate({ to: "/login", replace: true });
        return;
      }

      let {
        data: { session },
      } = await supabase.auth.getSession();

      const code = search.get("code");
      if (!session && code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          toast.error("Google sign-in didn't finish", { description: error.message });
          navigate({ to: "/login", replace: true });
          return;
        }
        ({
          data: { session },
        } = await supabase.auth.getSession());
      }

      if (!session?.user) {
        // Some OAuth responses deliver tokens in the URL hash; give the client a beat to pick them up.
        await new Promise((resolve) => window.setTimeout(resolve, 400));
        ({
          data: { session },
        } = await supabase.auth.getSession());
      }

      if (!session?.user) {
        setMessage("We couldn't complete sign-in. Redirecting to login…");
        toast.error("Google sign-in didn't finish", { description: "Please try signing in again." });
        navigate({ to: "/login", replace: true });
        return;
      }

      const user = session.user;
      const [{ data: profile }, { data: roleRows }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", user.id),
      ]);
      const account = profile as { onboarded?: boolean; account_status?: string | null } | null;

      if (account?.account_status === "suspended") {
        await supabase.auth.signOut();
        toast.error("Account suspended", {
          description: "Contact Jelite Tutor support if you believe this is a mistake.",
        });
        navigate({ to: "/login", replace: true });
        return;
      }

      const isAdmin =
        user.app_metadata?.role === "admin" ||
        (roleRows ?? []).some((row) => (row as { role?: string }).role === "admin");

      toast.success(`Signed in as ${user.email ?? "your account"}`, {
        description: isAdmin ? "Welcome back, Admin!" : undefined,
      });
      navigate({
        to: isAdmin ? "/admin" : account?.onboarded ? "/dashboard" : "/welcome",
        replace: true,
      });
    };

    void finish();
  }, [navigate]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 px-4 text-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        {message}
      </p>
    </div>
  );
}
