import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import {
  SchemaUpgradeRequiredError,
  checkAccountStatusSupport,
  fetchAdminAnalytics,
  fetchAdminOverview,
  fetchAdminUsers,
  fetchUserActivity,
  logAdminAction,
  sendAdminPasswordReset,
  setAdminAccountStatus,
  setAdminUserRoles,
  updateAdminUser,
} from "./api";
import { displayName } from "./format";
import type { AccountStatus, AdminProfilePatch, AdminRole, AdminUser, UserPlan } from "./types";

export const adminKeys = {
  overview: ["admin", "overview"] as const,
  users: ["admin", "users"] as const,
  analytics: ["admin", "analytics"] as const,
  statusSupport: ["admin", "account-status-support"] as const,
  userActivity: (userId: string) => ["admin", "user-activity", userId] as const,
};

function invalidateAdmin(client: QueryClient) {
  void client.invalidateQueries({ queryKey: ["admin"] });
}

function useActor() {
  const { user, profile } = useAuth();
  return {
    id: user?.id ?? "",
    email: user?.email ?? profile?.email ?? null,
  };
}

export function useAdminOverview() {
  return useQuery({ queryKey: adminKeys.overview, queryFn: fetchAdminOverview, staleTime: 30_000 });
}

export function useAdminUsers() {
  return useQuery({ queryKey: adminKeys.users, queryFn: fetchAdminUsers, staleTime: 30_000 });
}

export function useAdminAnalytics() {
  return useQuery({ queryKey: adminKeys.analytics, queryFn: fetchAdminAnalytics, staleTime: 60_000 });
}

export function useAccountStatusSupport() {
  return useQuery({
    queryKey: adminKeys.statusSupport,
    queryFn: checkAccountStatusSupport,
    staleTime: 5 * 60_000,
    retry: false,
  });
}

export function useUserActivity(userId: string | null) {
  return useQuery({
    queryKey: adminKeys.userActivity(userId ?? "none"),
    queryFn: () => fetchUserActivity(userId as string),
    enabled: Boolean(userId),
    staleTime: 30_000,
  });
}

export function useUpdateUser() {
  const client = useQueryClient();
  const actor = useActor();
  return useMutation({
    mutationFn: ({ user, patch }: { user: AdminUser; patch: AdminProfilePatch }) => updateAdminUser(user.id, patch),
    onSuccess: (_result, { user, patch }) => {
      toast.success(`Profile updated for ${displayName(user)}`);
      void logAdminAction(actor, "PROFILE_UPDATE", "profiles", user.id, { fields: Object.keys(patch) });
      invalidateAdmin(client);
    },
    onError: (error: Error) => toast.error("Couldn't save the profile", { description: error.message }),
  });
}

export function useSetUserRoles() {
  const client = useQueryClient();
  const actor = useActor();
  return useMutation({
    mutationFn: async ({
      user,
      nextRoles,
      adminCount,
    }: {
      user: AdminUser;
      nextRoles: AdminRole[];
      adminCount: number;
    }) => {
      const hadAdmin = user.roles.includes("admin");
      const keepsAdmin = nextRoles.includes("admin");
      if (user.id === actor.id && hadAdmin && !keepsAdmin) {
        throw new Error("You can't remove your own administrator role. Ask another admin to do it.");
      }
      if (hadAdmin && !keepsAdmin && adminCount <= 1) {
        throw new Error("At least one administrator must keep access to the dashboard.");
      }
      await setAdminUserRoles(user.id, user.roles, nextRoles);
    },
    onSuccess: (_result, { user }) => {
      toast.success("Admin permissions updated", { description: `Roles saved for ${displayName(user)}.` });
      void logAdminAction(actor, "ROLES_UPDATE", "user_roles", user.id);
      invalidateAdmin(client);
    },
    onError: (error: Error) => toast.error("Couldn't update roles", { description: error.message }),
  });
}

export function useSetAccountStatus() {
  const client = useQueryClient();
  const actor = useActor();
  return useMutation({
    mutationFn: ({
      user,
      status,
      reason,
    }: {
      user: AdminUser;
      status: AccountStatus;
      reason?: string;
    }) => setAdminAccountStatus(user.id, status, reason),
    onSuccess: (_result, { user, status, reason }) => {
      if (status === "suspended") {
        toast.success("Account suspended", { description: `${displayName(user)} can no longer sign in.` });
        void logAdminAction(actor, "ACCOUNT_SUSPENDED", "profiles", user.id, { reason: reason ?? null });
      } else {
        toast.success("Account restored", { description: `${displayName(user)} can sign in again.` });
        void logAdminAction(actor, "ACCOUNT_RESTORED", "profiles", user.id);
      }
      invalidateAdmin(client);
    },
    onError: (error: Error, { user }) => {
      if (error instanceof SchemaUpgradeRequiredError) {
        client.setQueryData(adminKeys.statusSupport, false);
        toast.error("Database upgrade needed", {
          description: "Apply the account status migration, then try again.",
        });
        return;
      }
      toast.error(`Couldn't update ${displayName(user)}`, { description: error.message });
    },
  });
}

export function useSendPasswordReset() {
  const actor = useActor();
  return useMutation({
    mutationFn: ({ email }: { email: string }) => sendAdminPasswordReset(email),
    onSuccess: (_result, { email }) => {
      toast.success("Password reset email sent", { description: `A reset link is on its way to ${email}.` });
      void logAdminAction(actor, "PASSWORD_RESET_SENT", "profiles", null, { email });
    },
    onError: (error: Error) => toast.error("Couldn't send the reset email", { description: error.message }),
  });
}

export function useBulkSetPlan() {
  const client = useQueryClient();
  const actor = useActor();
  return useMutation({
    mutationFn: async ({ users, plan }: { users: AdminUser[]; plan: UserPlan }) => {
      const results = await Promise.allSettled(users.map((user) => updateAdminUser(user.id, { plan })));
      const failed = results.filter((result) => result.status === "rejected") as PromiseRejectedResult[];
      return { total: users.length, failed: failed.length, firstError: failed[0]?.reason as Error | undefined };
    },
    onSuccess: ({ total, failed, firstError }, { plan }) => {
      const updated = total - failed;
      if (updated > 0) {
        toast.success(`${updated} learner${updated === 1 ? "" : "s"} moved to ${plan}`, {
          description: `Bulk plan update applied.`,
        });
        void logAdminAction(actor, "BULK_PLAN_UPDATE", "profiles", null, { plan, updated, failed });
      }
      if (failed > 0) {
        toast.error(`${failed} update${failed === 1 ? "" : "s"} failed`, { description: firstError?.message });
      }
      invalidateAdmin(client);
    },
    onError: (error: Error) => toast.error("Bulk plan update failed", { description: error.message }),
  });
}

export function useBulkSetAccountStatus() {
  const client = useQueryClient();
  const actor = useActor();
  return useMutation({
    mutationFn: async ({ users, status, reason }: { users: AdminUser[]; status: AccountStatus; reason?: string }) => {
      const results = await Promise.allSettled(
        users.map((user) => setAdminAccountStatus(user.id, status, reason)),
      );
      const failed = results.filter((result) => result.status === "rejected") as PromiseRejectedResult[];
      return { total: users.length, failed: failed.length, firstError: failed[0]?.reason as Error | undefined };
    },
    onSuccess: ({ total, failed, firstError }, { status }) => {
      const updated = total - failed;
      const verb = status === "suspended" ? "suspended" : "restored";
      if (updated > 0) {
        toast.success(`${updated} account${updated === 1 ? "" : "s"} ${verb}`);
        void logAdminAction(actor, status === "suspended" ? "ACCOUNT_SUSPENDED" : "ACCOUNT_RESTORED", "profiles", null, {
          bulk: true,
          updated,
          failed,
        });
      }
      if (failed > 0) {
        if (firstError instanceof SchemaUpgradeRequiredError) {
          client.setQueryData(adminKeys.statusSupport, false);
          toast.error("Database upgrade needed", { description: "Apply the account status migration, then try again." });
        } else {
          toast.error(`${failed} update${failed === 1 ? "" : "s"} failed`, { description: firstError?.message });
        }
      }
      invalidateAdmin(client);
    },
    onError: (error: Error) => toast.error("Bulk account update failed", { description: error.message }),
  });
}
