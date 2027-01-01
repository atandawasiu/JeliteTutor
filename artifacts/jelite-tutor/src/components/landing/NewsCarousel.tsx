import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Calendar, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/motion/Carousel";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { supabase } from "@/integrations/supabase/client";

type NewsPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  category: string | null;
  cover_url: string | null;
  created_at: string;
};

const LATEST_COUNT = 6;

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function NewsCarousel() {
  const [posts, setPosts] = useState<NewsPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const { data } = await supabase
        .from("blog_posts")
        .select("id, title, slug, excerpt, category, cover_url, created_at")
        .eq("published", true)
        .order("created_at", { ascending: false })
        .limit(LATEST_COUNT);

      if (cancelled) return;
      setPosts((data ?? []) as NewsPost[]);
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (!loading && posts.length === 0) return null;

  return (
    <section aria-label="Latest exam news and study tips" className="border-b border-border bg-secondary/30">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="News & updates"
            title="Exam news, deadlines and study tips"
            lead="JAMB, WAEC and admission updates as they are published, with practical guidance on what to do next."
          />
          <Button asChild variant="outline" className="w-fit shrink-0 rounded-xl font-semibold">
            <Link to="/blog">
              View all updates
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>

        {loading ? (
          <ul className="mt-10 grid gap-6 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
            {[0, 1, 2].map((placeholder) => (
              <li key={placeholder} className="overflow-hidden rounded-2xl border border-border bg-card">
                <div className="aspect-[16/9] animate-pulse bg-secondary" />
                <div className="flex flex-col gap-3 p-5">
                  <div className="h-3 w-24 animate-pulse rounded-full bg-secondary" />
                  <div className="h-5 w-4/5 animate-pulse rounded-full bg-secondary" />
                  <div className="h-3 w-full animate-pulse rounded-full bg-secondary" />
                  <div className="h-3 w-2/3 animate-pulse rounded-full bg-secondary" />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Carousel
            ariaLabel="Latest exam news and study tips"
            autoplayDelay={6000}
            loop={posts.length > 3}
            itemClassName="sm:flex-[0_0_50%] lg:flex-[0_0_33.3333%]"
            className="mt-10 sm:mt-12"
          >
            {posts.map((post) => (
              <NewsCard key={post.id} post={post} />
            ))}
          </Carousel>
        )}
      </div>
    </section>
  );
}

function NewsCard({ post }: { post: NewsPost }) {
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: post.slug }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-secondary">
        {post.cover_url ? (
          <img
            src={post.cover_url}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-gradient-hero-subtle text-primary">
            <Newspaper className="size-10" aria-hidden="true" />
          </div>
        )}
        {post.category ? (
          <span className="absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-semibold text-foreground backdrop-blur">
            {post.category}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Calendar className="size-3.5" aria-hidden="true" />
          <time dateTime={post.created_at}>{formatDate(post.created_at)}</time>
        </p>
        <h3 className="mt-2 font-display text-lg font-bold leading-snug text-foreground line-clamp-2 group-hover:text-primary">
          {post.title}
        </h3>
        {post.excerpt ? (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground line-clamp-3">
            {post.excerpt}
          </p>
        ) : null}
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
          Read update
          <ArrowRight
            className="size-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
}
