import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Bell, CheckCheck, Loader2, Megaphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { RequireAuth } from "@/components/RequireAuth";
import { MemberAreaBar } from "@/components/member/MemberAreaBar";
import { cn } from "@/lib/utils";

type Notification = {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  read: boolean;
  created_at: string;
};

type Announcement = {
  id: string;
  title: string;
  body: string;
  type: string;
  created_at: string;
  expires_at: string | null;
};

export const Route = createFileRoute("/notifications")({
  component: () => (
    <RequireAuth>
      <NotificationsPage />
    </RequireAuth>
  ),
});

const STATIC_ROUTES = new Set([
  "/",
  "/dashboard",
  "/exams",
  "/practice",
  "/tools",
  "/bookmarks",
  "/sat",
  "/ielts",
  "/leaderboard",
  "/cbt-centers",
  "/chat",
  "/blog",
  "/community",
  "/schools",
  "/pricing",
  "/profile",
  "/welcome",
]);

/** Turns a stored notification link into a typed router target. */
function resolveInternalLink(link: string | null): { to: string; params?: Record<string, string> } | null {
  if (!link || !link.startsWith("/") || link.startsWith("//")) return null;
  if (STATIC_ROUTES.has(link)) return { to: link };
  const threadMatch = link.match(/^\/community\/([^/?#]+)$/);
  if (threadMatch) return { to: "/community/$threadId", params: { threadId: threadMatch[1] } };
  const blogMatch = link.match(/^\/blog\/([^/?#]+)$/);
  if (blogMatch) return { to: "/blog/$slug", params: { slug: blogMatch[1] } };
  return null;
}

const dateFormat = new Intl.DateTimeFormat("en-NG", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

function NotificationsPage() {
  const { user } = useAuth();
  const userId = user?.id;
  const [items, setItems] = useState<Notification[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    const loadNotifications = async () => {
      const { data } = await supabase
        .from("notifications")
        .select("id, type, title, body, link, read, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(60);
      setItems((data ?? []) as Notification[]);
      setLoading(false);
    };

    const loadAnnouncements = async () => {
      const { data } = await supabase
        .from("announcements")
        .select("id, title, body, type, created_at, expires_at")
        .eq("active", true)
        .order("created_at", { ascending: false });
      const now = Date.now();
      setAnnouncements(
        ((data ?? []) as Announcement[]).filter((a) => !a.expires_at || new Date(a.expires_at).getTime() > now),
      );
    };

    void loadNotifications();
    void loadAnnouncements();

    // Unique topic per subscription: removeChannel is async, so re-subscribing on the same topic
    // can find the previous channel still closing and throw when adding callbacks.
    const channel = supabase
      .channel(`notifications-page-${userId}_${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
        () => void loadNotifications(),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const unread = useMemo(() => items.filter((item) => !item.read), [items]);

  const markRead = async (notification: Notification) => {
    if (!user || notification.read) return;
    setItems((current) =>
      current.map((item) => (item.id === notification.id ? { ...item, read: true } : item)),
    );
    await supabase
      .from("notifications")
      .update({ read: true })
      .eq("id", notification.id)
      .eq("user_id", user.id);
  };

  const markAllRead = async () => {
    if (!user || unread.length === 0) return;
    setItems((current) => current.map((item) => ({ ...item, read: true })));
    const { error } = await supabase
      .from("notifications")
      .update({ read: true })
      .eq("user_id", user.id)
      .eq("read", false);
    if (error) toast.error("Notifications couldn't be marked as read.");
    else toast.success("All notifications marked as read");
  };

  const renderNotification = (notification: Notification) => {
    const resolved = resolveInternalLink(notification.link);

    const inner = (
      <>
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-full",
            notification.read ? "bg-secondary text-muted-foreground" : "bg-destructive/10 text-destructive",
          )}
        >
          <Bell className="size-4" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-start justify-between gap-3">
            <span
              className={cn(
                "block text-sm text-foreground",
                notification.read ? "font-medium" : "font-semibold",
              )}
            >
              {notification.title}
            </span>
            {!notification.read ? (
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary">
                <span className="sr-only">Unread</span>
              </span>
            ) : null}
          </span>
          {notification.body ? (
            <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{notification.body}</span>
          ) : null}
          <span className="mt-1.5 block text-xs text-muted-foreground">
            {dateFormat.format(new Date(notification.created_at))}
          </span>
        </span>
      </>
    );

    const className = cn(
      "flex w-full items-start gap-3 rounded-2xl border px-4 py-3.5 text-left transition-colors hover:border-primary/30",
      notification.read ? "border-border bg-card" : "border-primary/20 bg-primary/5",
    );

    if (resolved) {
      return (
        <Link
          key={notification.id}
          to={resolved.to as never}
          params={resolved.params as never}
          onClick={() => void markRead(notification)}
          className={className}
        >
          {inner}
        </Link>
      );
    }

    return (
      <button
        key={notification.id}
        type="button"
        onClick={() => void markRead(notification)}
        className={className}
      >
        {inner}
      </button>
    );
  };

  const emptyState = (icon: typeof Bell, title: string, description: string) => {
    const Icon = icon;
    return (
      <div className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-card px-5 py-14 text-center">
        <Icon className="size-8 text-muted-foreground" aria-hidden="true" />
        <p className="mt-3 text-sm font-semibold text-foreground">{title}</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      </div>
    );
  };

  const tabClass =
    "relative rounded-none border-b-2 border-transparent px-0 pb-3 pt-1 text-sm font-semibold text-muted-foreground shadow-none hover:text-foreground data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none";

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-4 sm:px-6">
      <MemberAreaBar />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-extrabold text-foreground">Notifications</h1>
        {unread.length > 0 ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => void markAllRead()}
            className="gap-2 rounded-full border-border font-semibold"
          >
            <CheckCheck className="size-4" aria-hidden="true" />
            Mark all as read
          </Button>
        ) : null}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
          <span className="sr-only">Loading notifications</span>
        </div>
      ) : (
        <Tabs defaultValue="all">
          <TabsList className="flex h-auto w-full items-center justify-start gap-6 rounded-none border-b border-border bg-transparent p-0">
            <TabsTrigger value="all" className={tabClass}>
              All
            </TabsTrigger>
            <TabsTrigger value="unread" className={tabClass}>
              Unread
              <span className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-secondary px-1.5 py-0.5 text-[11px] font-bold text-secondary-foreground">
                {unread.length}
              </span>
            </TabsTrigger>
            <TabsTrigger value="news" className={tabClass}>
              News
              <span className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-secondary px-1.5 py-0.5 text-[11px] font-bold text-secondary-foreground">
                {announcements.length}
              </span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-5">
            {items.length === 0 ? (
              emptyState(Bell, "No notifications yet", "Replies, results and study reminders will show up here.")
            ) : (
              <div className="flex flex-col gap-2.5">{items.map(renderNotification)}</div>
            )}
          </TabsContent>

          <TabsContent value="unread" className="mt-5">
            {unread.length === 0 ? (
              emptyState(CheckCheck, "You're all caught up", "Every notification has been read.")
            ) : (
              <div className="flex flex-col gap-2.5">{unread.map(renderNotification)}</div>
            )}
          </TabsContent>

          <TabsContent value="news" className="mt-5">
            {announcements.length === 0 ? (
              emptyState(Megaphone, "No news right now", "Exam updates and platform news will appear here.")
            ) : (
              <div className="flex flex-col gap-2.5">
                {announcements.map((announcement) => (
                  <article
                    key={announcement.id}
                    className="flex items-start gap-3 rounded-2xl border border-border bg-card px-4 py-3.5"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                      <Megaphone className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-sm font-semibold text-foreground">{announcement.title}</h2>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{announcement.body}</p>
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        {dateFormat.format(new Date(announcement.created_at))}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
