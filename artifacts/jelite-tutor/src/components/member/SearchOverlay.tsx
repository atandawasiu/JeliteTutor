import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Loader2,
  MessageSquareText,
  MonitorPlay,
  Newspaper,
  School,
  Search,
  TrendingUp,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

type FilterKey = "all" | "exams" | "news" | "schools" | "community";

type Results = {
  exams: { id: string; name: string; exam_type: string | null }[];
  news: { id: string; title: string; slug: string; category: string | null }[];
  schools: { id: string; name: string; state: string | null; school_type: string | null }[];
  threads: { id: string; title: string }[];
};

const EMPTY_RESULTS: Results = { exams: [], news: [], schools: [], threads: [] };

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "exams", label: "Exams" },
  { key: "news", label: "News and posts" },
  { key: "schools", label: "Schools" },
  { key: "community", label: "Community" },
];

const POPULAR_SEARCHES = [
  "JAMB",
  "WAEC",
  "NECO",
  "Post-UTME",
  "University cut-off marks",
  "CBT centres",
  "Scholarships",
];

type SearchOverlayProps = {
  open: boolean;
  onClose: () => void;
};

/** Full-screen member search: filters, popular searches and live results. */
export function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [results, setResults] = useState<Results>(EMPTY_RESULTS);
  const [searching, setSearching] = useState(false);
  const [searchedFor, setSearchedFor] = useState("");

  const trimmed = query.trim();

  useEffect(() => {
    if (!open) {
      setQuery("");
      setFilter("all");
      setResults(EMPTY_RESULTS);
      setSearching(false);
      setSearchedFor("");
    }
  }, [open]);

  useEffect(() => {
    if (!open || trimmed.length < 2) {
      setResults(EMPTY_RESULTS);
      setSearching(false);
      setSearchedFor("");
      return;
    }

    let cancelled = false;
    setSearching(true);
    const pattern = `%${trimmed}%`;
    const timer = window.setTimeout(async () => {
      const [examsRes, newsRes, schoolsRes, threadsRes] = await Promise.all([
        supabase.from("exams").select("id, name, exam_type").ilike("name", pattern).limit(5),
        supabase
          .from("blog_posts")
          .select("id, title, slug, category")
          .eq("published", true)
          .ilike("title", pattern)
          .limit(5),
        supabase.from("schools").select("id, name, state, school_type").ilike("name", pattern).limit(5),
        supabase
          .from("forum_threads")
          .select("id, title")
          .ilike("title", pattern)
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      if (cancelled) return;
      setResults({
        exams: (examsRes.data ?? []) as Results["exams"],
        news: (newsRes.data ?? []) as Results["news"],
        schools: (schoolsRes.data ?? []) as Results["schools"],
        threads: (threadsRes.data ?? []) as Results["threads"],
      });
      setSearchedFor(trimmed);
      setSearching(false);
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, trimmed]);

  const show = (key: Exclude<FilterKey, "all">) => filter === "all" || filter === key;

  const totalResults =
    (show("exams") ? results.exams.length : 0) +
    (show("news") ? results.news.length : 0) +
    (show("schools") ? results.schools.length : 0) +
    (show("community") ? results.threads.length : 0);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!trimmed) return;
    onClose();
    navigate({ to: "/exams", search: { q: trimmed } });
  };

  const rowClass =
    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-none";

  return (
    <DialogPrimitive.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[80] bg-foreground/40 backdrop-blur-sm data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 top-0 z-[90] mx-auto flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-b-3xl border-b border-border bg-background shadow-2xl outline-none data-[state=closed]:animate-out data-[state=closed]:slide-out-to-top data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:slide-in-from-top data-[state=open]:fade-in-0 sm:top-6 sm:rounded-3xl sm:border"
        >
          <DialogPrimitive.Title className="sr-only">Search Jelite Tutor</DialogPrimitive.Title>

          <form onSubmit={submit} role="search" className="flex items-center gap-3 border-b border-border px-4 py-3">
            <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <label htmlFor="member-search" className="sr-only">
              Search exams, questions, news, schools and community posts
            </label>
            <input
              ref={inputRef}
              id="member-search"
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search people, schools, news and questions"
              className="h-10 min-w-0 flex-1 bg-transparent text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              Close
            </button>
          </form>

          <div
            role="group"
            aria-label="Filter results"
            className="flex gap-2 overflow-x-auto border-b border-border px-4 py-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {FILTERS.map((item) => (
              <button
                key={item.key}
                type="button"
                aria-pressed={filter === item.key}
                onClick={() => setFilter(item.key)}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                  filter === item.key
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-secondary",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto px-2 py-3">
            {trimmed.length < 2 ? (
              <div className="px-2">
                <p className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Popular searches
                </p>
                <ul className="flex flex-col">
                  {POPULAR_SEARCHES.map((term) => (
                    <li key={term}>
                      <button
                        type="button"
                        onClick={() => setQuery(term)}
                        className={`${rowClass} w-full text-sm text-foreground`}
                      >
                        <TrendingUp className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                        {term}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : searching && searchedFor !== trimmed ? (
              <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Searching…
              </div>
            ) : totalResults === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="text-sm font-medium text-foreground">No matches for “{trimmed}”</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try another keyword, or press Enter to browse matching exams.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {show("exams") && results.exams.length > 0 ? (
                  <ResultSection title="Exams">
                    {results.exams.map((exam) => (
                      <li key={exam.id}>
                        <Link
                          to="/exams"
                          search={{ q: exam.name }}
                          onClick={onClose}
                          className={rowClass}
                        >
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <MonitorPlay className="size-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium text-foreground">{exam.name}</span>
                            <span className="block text-xs capitalize text-muted-foreground">
                              Exam{exam.exam_type ? ` · ${exam.exam_type.replace(/_/g, " ")}` : ""}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ResultSection>
                ) : null}

                {show("news") && results.news.length > 0 ? (
                  <ResultSection title="News and posts">
                    {results.news.map((post) => (
                      <li key={post.id}>
                        <Link
                          to="/blog/$slug"
                          params={{ slug: post.slug }}
                          onClick={onClose}
                          className={rowClass}
                        >
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground">
                            <Newspaper className="size-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium text-foreground">{post.title}</span>
                            <span className="block text-xs text-muted-foreground">
                              News{post.category ? ` · ${post.category}` : ""}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ResultSection>
                ) : null}

                {show("schools") && results.schools.length > 0 ? (
                  <ResultSection title="Schools">
                    {results.schools.map((school) => (
                      <li key={school.id}>
                        <Link
                          to="/schools"
                          search={{ q: school.name }}
                          onClick={onClose}
                          className={rowClass}
                        >
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                            <School className="size-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium text-foreground">{school.name}</span>
                            <span className="block text-xs capitalize text-muted-foreground">
                              {[school.school_type?.replace(/_/g, " "), school.state].filter(Boolean).join(" · ") ||
                                "School"}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ResultSection>
                ) : null}

                {show("community") && results.threads.length > 0 ? (
                  <ResultSection title="Community">
                    {results.threads.map((thread) => (
                      <li key={thread.id}>
                        <Link
                          to="/community/$threadId"
                          params={{ threadId: thread.id }}
                          onClick={onClose}
                          className={rowClass}
                        >
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground">
                            <MessageSquareText className="size-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium text-foreground">{thread.title}</span>
                            <span className="block text-xs text-muted-foreground">Community discussion</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ResultSection>
                ) : null}
              </div>
            )}
          </div>

          {trimmed.length >= 2 ? (
            <button
              type="submit"
              onClick={submit}
              className="flex items-center justify-center gap-2 border-t border-border bg-secondary/50 px-4 py-3 text-sm font-semibold text-primary transition-colors hover:bg-secondary"
            >
              <Search className="size-4" aria-hidden="true" />
              See all results for “{trimmed}”
            </button>
          ) : null}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function ResultSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {title}
      </h2>
      <ul className="flex flex-col">{children}</ul>
    </section>
  );
}
