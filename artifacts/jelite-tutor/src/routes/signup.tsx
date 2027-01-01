import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { recordActivity } from "@/lib/activity";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { AuthField } from "@/components/auth/AuthField";
import { PasswordField } from "@/components/auth/PasswordField";
import { AuthAlert } from "@/components/auth/AuthAlert";
import { PhoneField, PHONE_COUNTRIES, type PhoneCountry } from "@/components/auth/PhoneField";
import { authErrorMessage } from "@/components/auth/authErrorMessage";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
});

type SignupErrors = {
  firstName?: string;
  lastName?: string;
  username?: string;
  phone?: string;
  email?: string;
  password?: string;
};

const USERNAME_PATTERN = /^[a-zA-Z][a-zA-Z0-9_]{2,19}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FIELD_ORDER: (keyof SignupErrors)[] = [
  "firstName",
  "lastName",
  "username",
  "phone",
  "email",
  "password",
];

function SignupPage() {
  const navigate = useNavigate();
  const { signUp } = useAuth();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [country, setCountry] = useState<PhoneCountry>(PHONE_COUNTRIES[0]);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<SignupErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);

  const clearError = (field: keyof SignupErrors) => {
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validate = (): SignupErrors => {
    const next: SignupErrors = {};

    if (!firstName.trim()) next.firstName = "Enter your first name.";
    if (!lastName.trim()) next.lastName = "Enter your last name.";

    if (!username.trim()) next.username = "Choose a username.";
    else if (!USERNAME_PATTERN.test(username.trim())) {
      next.username = "3–20 characters, starting with a letter. Letters, numbers and underscores only.";
    }

    const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
    if (!phone.trim()) next.phone = "Enter your phone number.";
    else if (digits.length < 7 || digits.length > 11) next.phone = "Enter a valid phone number.";

    if (!email.trim()) next.email = "Enter your email address.";
    else if (!EMAIL_PATTERN.test(email.trim())) next.email = "Enter a valid email address.";

    if (!password) next.password = "Create a password.";
    else if (password.length < 8) next.password = "Use at least 8 characters.";

    return next;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const next = validate();
    setErrors(next);
    const firstInvalid = FIELD_ORDER.find((field) => next[field]);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    const fullName = `${firstName.trim()} ${lastName.trim()}`;
    const national = phone.replace(/\D/g, "").replace(/^0+/, "");
    const fullPhone = `${country.dial}${national}`;
    const handle = username.trim().toLowerCase();

    setSubmitting(true);
    const { error, needsConfirmation } = await signUp(email.trim(), password, fullName, {
      username: handle,
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      phone: fullPhone,
    });

    if (error) {
      setSubmitting(false);
      const message = error.message.toLowerCase();
      setFormError(
        message.includes("already") || message.includes("registered")
          ? "An account with this email already exists. Log in instead."
          : authErrorMessage(error),
      );
      return;
    }

    if (needsConfirmation) {
      setSubmitting(false);
      setAwaitingConfirmation(true);
      toast.success("Check your inbox to confirm your email, then log in.");
      return;
    }

    try {
      // Allow the database trigger to create the profile row before enriching it.
      await new Promise((resolve) => setTimeout(resolve, 500));
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await recordActivity("account_created", { username: handle });
        await supabase
          .from("profiles")
          .update({ full_name: fullName, whatsapp: fullPhone })
          .eq("id", user.id);
      }
    } catch {
      // Profile enrichment is best-effort; the account itself is already created.
    }

    setSubmitting(false);
    toast.success("Account created! Welcome to Jelite Tutor.");
    navigate({ to: "/welcome" });
  };

  if (awaitingConfirmation) {
    return (
      <AuthShell>
        <AuthHeading
          title="Check your inbox"
          subtitle={`We sent a confirmation link to ${email.trim()}. Open it to activate your account, then log in.`}
        />
        <Button asChild className="mt-7 h-12 w-full rounded-full text-base font-semibold">
          <Link to="/login">Go to Login</Link>
        </Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <AuthHeading title="Create Account" subtitle="Get Started with Your Study Journey" />

      <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
        {formError ? <AuthAlert message={formError} /> : null}

        <div className="grid grid-cols-2 gap-3">
          <AuthField
            id="firstName"
            label="First Name"
            autoComplete="given-name"
            placeholder="e.g. Adaeze"
            value={firstName}
            error={errors.firstName}
            onChange={(event) => {
              setFirstName(event.target.value);
              clearError("firstName");
            }}
          />
          <AuthField
            id="lastName"
            label="Last Name"
            autoComplete="family-name"
            placeholder="e.g. Okafor"
            value={lastName}
            error={errors.lastName}
            onChange={(event) => {
              setLastName(event.target.value);
              clearError("lastName");
            }}
          />
        </div>

        <AuthField
          id="username"
          label="Username"
          autoComplete="username"
          placeholder="Enter Your Username"
          value={username}
          error={errors.username}
          onChange={(event) => {
            setUsername(event.target.value);
            clearError("username");
          }}
        />

        <PhoneField
          id="phone"
          label="Phone Number"
          country={country}
          onCountryChange={setCountry}
          value={phone}
          onValueChange={(value) => {
            setPhone(value);
            clearError("phone");
          }}
          error={errors.phone}
        />

        <AuthField
          id="email"
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="Enter Your Email"
          value={email}
          error={errors.email}
          onChange={(event) => {
            setEmail(event.target.value);
            clearError("email");
          }}
        />

        <PasswordField
          id="password"
          label="Password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          value={password}
          error={errors.password}
          onChange={(event) => {
            setPassword(event.target.value);
            clearError("password");
          }}
        />

        <Button
          type="submit"
          disabled={submitting}
          className="h-12 w-full rounded-full text-base font-semibold"
        >
          {submitting ? (
            <>
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
              <span className="sr-only">Creating your account</span>
            </>
          ) : (
            "Create an Account"
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-[15px] text-muted-foreground">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
