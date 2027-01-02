import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Session, User } from "@supabase/supabase-js";

type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  plan: "free" | "premium";
  avatar_url: string | null;
  onboarded: boolean;
  student_code: string | null;
};
type AccountAwareProfile = Profile & { account_status?: string | null };
type Role = "admin" | "contributor" | "student" | "agent" | "cbt_centre" | "edu_consultant";

type AuthContextType = {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  roles: Role[];
  isAdmin: boolean;
  loading: boolean;
  authNotice: string | null;
  clearAuthNotice: () => void;
  signUp: (
    email: string,
    password: string,
    fullName: string,
    details?: Record<string, unknown>,
  ) => Promise<{ error: Error | null; needsConfirmation: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signInWithGoogle: () => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
  refreshSession: () => Promise<void>;
};

const SUSPENDED_NOTICE =
  "Your Jelite Tutor account has been suspended. Contact support if you believe this is a mistake.";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const loadUserData = async (uid: string, authUser: User | null) => {
    const [{ data: prof }, { data: roleRows }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", uid).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", uid),
    ]);

    const profileRow = prof as AccountAwareProfile | null;
    if (profileRow?.account_status === "suspended") {
      await supabase.auth.signOut();
      setProfile(null);
      setRoles([]);
      setAuthNotice(SUSPENDED_NOTICE);
      return;
    }

    setProfile(profileRow);
    const databaseRoles = ((roleRows ?? []) as { role: Role }[]).map((row) => row.role);
    const merged = new Set<Role>(databaseRoles);
    if (authUser && authUser.id === uid && authUser.app_metadata?.role === "admin") merged.add("admin");
    setRoles([...merged]);
  };

  useEffect(() => {
    let active = true;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, sess) => {
      if (event === "INITIAL_SESSION") return;
      setSession(sess);
      setUser(sess?.user ?? null);
      if (sess?.user) {
        setLoading(true);
        // Defer Supabase calls to avoid the auth callback deadlock
        setTimeout(() => {
          loadUserData(sess.user.id, sess.user).finally(() => {
            if (active) setLoading(false);
          });
        }, 0);
      } else {
        setProfile(null);
        setRoles([]);
        if (active) setLoading(false);
      }
    });

    supabase.auth.getSession().then(async ({ data: { session: sess } }) => {
      if (!active) return;
      setSession(sess);
      setUser(sess?.user ?? null);
      if (sess?.user) await loadUserData(sess.user.id, sess.user);
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signUp = async (
    email: string,
    password: string,
    fullName: string,
    details: Record<string, unknown> = {},
  ) => {
    setAuthNotice(null);
    const redirectUrl = import.meta.env.VITE_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/`;
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: redirectUrl, data: { full_name: fullName, ...details } },
    });
    return { error, needsConfirmation: !error && !data.session };
  };

  const signIn = async (email: string, password: string) => {
    setAuthNotice(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signInWithGoogle = async () => {
    setAuthNotice(null);
    const redirectTo =
      (import.meta.env.VITE_SUPABASE_REDIRECT_URL as string | undefined) ||
      (import.meta.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL as string | undefined) ||
      `${window.location.origin}/auth/callback`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo, queryParams: { prompt: "select_account" } },
    });
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setRoles([]);
  };

  const refreshSession = async () => {
    const { data } = await supabase.auth.refreshSession();
    setSession(data.session);
    setUser(data.session?.user ?? null);
    if (data.session?.user) await loadUserData(data.session.user.id, data.session.user);
  };

  const refresh = async () => {
    await refreshSession();
  };

  const clearAuthNotice = () => setAuthNotice(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        roles,
        isAdmin: roles.includes("admin"),
        loading,
        authNotice,
        clearAuthNotice,
        signUp,
        signIn,
        signInWithGoogle,
        signOut,
        refresh,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
