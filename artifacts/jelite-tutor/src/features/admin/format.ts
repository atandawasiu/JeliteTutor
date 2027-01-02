import type { AdminUser } from "./types";

const numberFormatter = new Intl.NumberFormat("en-NG");

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return numberFormatter.format(value);
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function timeAgo(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso).getTime();
  if (Number.isNaN(date)) return "—";
  const seconds = Math.max(0, Math.floor((Date.now() - date) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

export function initials(user: Pick<AdminUser, "fullName" | "email">): string {
  const source = user.fullName.trim() || user.email.trim();
  if (!source) return "?";
  const parts = source.replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function displayName(user: Pick<AdminUser, "fullName" | "email">): string {
  return user.fullName.trim() || user.email.trim() || "Unnamed learner";
}

/** Rounds an axis maximum up to a friendly value so tick labels stay clean and non-negative. */
export function niceCeiling(value: number): number {
  if (!Number.isFinite(value) || value <= 4) return 4;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const step = magnitude / 2;
  return Math.ceil(value / step) * step;
}

/** Even, whole-number tick marks from 0 to the axis maximum. */
export function axisTicks(max: number, segments = 3): number[] {
  const round = max >= 100 ? (value: number) => Math.round(value / 10) * 10 : Math.round;
  const ticks = Array.from({ length: segments + 1 }, (_, index) => round((max / segments) * index));
  return Array.from(new Set(ticks)).sort((a, b) => a - b);
}

function csvCell(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export function downloadUsersCsv(users: AdminUser[]) {
  const header = ["Name", "Email", "Plan", "Roles", "Status", "Attempts (90d)", "Avg score", "Joined", "User ID"];
  const rows = users.map((user) =>
    [
      displayName(user),
      user.email,
      user.plan,
      user.roles.join("; "),
      user.status,
      user.attempts,
      user.averageScore === null ? "" : Math.round(user.averageScore),
      user.createdAt,
      user.id,
    ]
      .map(csvCell)
      .join(","),
  );
  const csv = [header.map(csvCell).join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `jelite-learners-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
