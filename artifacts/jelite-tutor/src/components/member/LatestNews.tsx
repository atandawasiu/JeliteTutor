import { Link } from "@tanstack/react-router";
import { ArrowRight, Newspaper } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type Post = {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  cover_url: string | null;
  created_at: string;
};

/** Latest published posts for the member dashboard. */
export function LatestNews() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("blog_posts")
        .select("id, title, slug, category, cover_url, created_at")
        .eq("published", true)
        .order("created_at", { ascending: false })
        .limit(3);
      setPosts((data ?? []) as Post[]);
      setLoading(false);
    })();
  }, []);

  return (
    <section className="mt-8" aria-labelledby="latest-news-heading">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id="latest-news-heading" className="font-display text-lg font-bold text-foreground">
          Latest News
        </h2>
        <Link to="/blog" className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
          All news <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((key) => (
            <div key={key} className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className="aspect-video w-full animate-pulse bg-secondary" />
              <div className="space-y-2 p-4">
                <div className="h-3 w-20 animate-pulse rounded bg-secondary" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-secondary" />
              </div>
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card px-5 py-10 text-center">
          <Newspaper className="mx-auto size-8 text-muted-foreground" aria-hidden="true" />
          <p className="mt-3 text-sm text-muted-foreground">Exam news and study tips will appear here.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Link
              key={post.id}
              to="/blog/$slug"
              params={{ slug: post.slug }}
              className="group overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/30"
            >
              <div className="aspect-video w-full overflow-hidden bg-secondary">
                {post.cover_url ? (
                  <img
                    src={post.cover_url}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center text-primary">
                    <Newspaper className="size-10" aria-hidden="true" />
                  </div>
                )}
              </div>
              <div className="p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
                  {post.category ?? "General News"}
                </p>
                <h3 className="mt-1 font-display text-base font-bold leading-snug text-foreground group-hover:text-primary">
                  {post.title}
                </h3>
                <p className="mt-2 text-xs text-muted-foreground">
                  {new Date(post.created_at).toLocaleDateString("en-NG", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
