import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { AuthField } from "@/components/auth/AuthField";
import { PasswordField } from "@/components/auth/PasswordField";
import { AuthAlert } from "@/components/auth/AuthAlert";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { authErrorMessage } from "@/components/auth/authErrorMessage";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

type LoginErrors = { identifier?: string; password?: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginPage() {
  const navigate = useNavigate();
  const { signIn, signInWithGoogle, authNotice } = useAuth();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetError, setResetError] = useState<string | undefined>(undefined);
  const [resetting, setResetting] = useState(false);

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setGoogleBusy(true);
    const { error } = await signInWithGoogle();
    if (error) {
      setGoogleBusy(false);
      setFormError(authErrorMessage(error));
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const value = identifier.trim();
    const next: LoginErrors = {};
    if (!value) next.identifier = "Enter your username or email.";
    else if (!value.includes("@")) next.identifier = "Log in with the email address linked to your username.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);

    if (next.identifier || next.password) {
      document.getElementById(next.identifier ? "identifier" : "password")?.focus();
      return;
    }

    setSubmitting(true);
    const { error } = await signIn(value, password);
    if (error) {
      setSubmitting(false);
      setFormError(authErrorMessage(error));
      document.getElementById("password")?.focus();
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    let isAdmin = false;
    let isOnboarded = false;
    if (user) {
      const [{ data: account }, { data: roleRows }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", user.id),
      ]);
      const accountRow = account as { onboarded?: boolean; account_status?: string | null } | null;
      if (accountRow?.account_status === "suspended") {
        await supabase.auth.signOut();
        setSubmitting(false);
        setFormError("This account has been suspended. Contact Jelite Tutor support if you believe this is a mistake.");
        return;
      }
      isAdmin =
        user.app_metadata?.role === "admin" ||
        (roleRows ?? []).some((row) => (row as { role?: string }).role === "admin");
      isOnboarded = accountRow?.onboarded ?? false;
    }
    setSubmitting(false);
    toast.success(isAdmin ? "Welcome back, Admin!" : "Welcome back!");
    navigate({ to: isAdmin ? "/admin" : isOnboarded ? "/dashboard" : "/welcome" });
  };

  const handleReset = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const mail = resetEmail.trim();
    if (!EMAIL_PATTERN.test(mail)) {
      setResetError("Enter a valid email address.");
      document.getElementById("reset-email")?.focus();
      return;
    }
    setResetError(undefined);
    setResetting(true);
    const { error } = await supabase.auth.resetPasswordForEmail(mail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setResetting(false);
    if (error) {
      setFormError(authErrorMessage(error));
      return;
    }
    toast.success("Check your inbox for a password reset link.");
    setForgotMode(false);
    setResetEmail("");
  };

  return (
    <AuthShell>
      {forgotMode ? (
        <>
          <AuthHeading
            title="Forgot Password?"
            subtitle="Enter your email and we'll send you a link to reset your password."
          />

          <form onSubmit={handleReset} noValidate className="mt-7 space-y-5">
            {formError ? <AuthAlert message={formError} /> : null}

            <AuthField
              id="reset-email"
              label="Email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="Enter Your Email"
              value={resetEmail}
              error={resetError}
              onChange={(event) => {
                setResetEmail(event.target.value);
                if (resetError) setResetError(undefined);
              }}
            />

            <Button
              type="submit"
              disabled={resetting}
              className="h-12 w-full rounded-full text-base font-semibold"
            >
              {resetting ? (
                <>
                  <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                  <span className="sr-only">Sending reset link</span>
                </>
              ) : (
                "Send Reset Link"
              )}
            </Button>

            <button
              type="button"
              onClick={() => {
                setForgotMode(false);
                setFormError(null);
                setResetError(undefined);
              }}
              className="mx-auto block text-[15px] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Back to Login
            </button>
          </form>
        </>
      ) : (
        <>
          <AuthHeading title="Welcome back" subtitle="Login to your account" />

          <div className="mt-7 space-y-5">
            <GoogleSignInButton
              onClick={handleGoogleSignIn}
              busy={googleBusy}
              disabled={submitting}
            />

            <p className="text-center text-base font-medium text-foreground/80">OR</p>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {formError || authNotice ? <AuthAlert message={formError ?? authNotice ?? ""} /> : null}

              <AuthField
                id="identifier"
                label="Username or Email"
                type="text"
                autoComplete="username"
                placeholder="Username or Email"
                value={identifier}
                error={errors.identifier}
                onChange={(event) => {
                  setIdentifier(event.target.value);
                  if (errors.identifier) setErrors((current) => ({ ...current, identifier: undefined }));
                }}
              />

              <PasswordField
                id="password"
                label="Password"
                placeholder="********"
                autoComplete="current-password"
                value={password}
                error={errors.password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (errors.password) setErrors((current) => ({ ...current, password: undefined }));
                }}
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setForgotMode(true);
                    setFormError(null);
                  }}
                  className="text-[15px] font-medium text-primary underline-offset-4 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <Button
                type="submit"
                disabled={submitting || googleBusy}
                className="h-12 w-full rounded-full text-base font-semibold"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                    <span className="sr-only">Logging in</span>
                  </>
                ) : (
                  "Login"
                )}
              </Button>
            </form>

            <p className="pt-1 text-center text-[15px] text-muted-foreground">
              New here?{" "}
              <Link
                to="/signup"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                Create Account
              </Link>
            </p>

            <Button
              asChild
              variant="outline"
              className="mx-auto flex h-12 w-3/5 min-w-48 rounded-full border-border bg-background text-base font-semibold text-primary shadow-none hover:bg-secondary hover:text-primary"
            >
              <Link to="/">Continue as a Guest</Link>
            </Button>
          </div>
        </>
      )}
    </AuthShell>
  );
}
