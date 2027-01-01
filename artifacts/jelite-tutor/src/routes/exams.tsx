import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Clock, BookOpen, Loader2, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

type Exam = {
  id: string; name: string; slug: string; description: string | null;
  region: string; country: string | null; duration_minutes: number;
  subjects: { id: string; name: string; slug: string }[];
};

type ExamsSearch = { q?: string };

export const Route = createFileRoute("/exams")({
  validateSearch: (search: Record<string, unknown>): ExamsSearch => {
    const raw = typeof search.q === "string" ? search.q.trim().slice(0, 80) : "";
    return raw ? { q: raw } : {};
  },
  component: ExamsPage,
});

function ExamsPage() {
  const { q } = Route.useSearch();
  const navigate = useNavigate();
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("exams")
        .select("id, name, slug, description, region, country, duration_minutes, subjects(id, name, slug)")
        .order("name");
      setExams((data ?? []) as Exam[]);
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    const query = q?.toLowerCase();
    if (!query) return exams;
    return exams.filter((exam) => {
      const subjects = exam.subjects?.map((subject) => subject.name).join(" ") ?? "";
      return `${exam.name} ${exam.slug} ${exam.description ?? ""} ${subjects}`
        .toLowerCase()
        .includes(query);
    });
  }, [exams, q]);

  const clearSearch = () => navigate({ to: "/exams", search: {} });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl">Browse Exams</h1>
          <p className="mt-2 text-muted-foreground">Choose an exam, pick a subject, and start practicing.</p>
        </div>
        {q && !loading ? (
          <div className="flex w-fit items-center gap-2 rounded-full border border-border bg-card py-1.5 pl-3.5 pr-1.5 text-sm">
            <span className="text-muted-foreground">Search</span>
            <span className="max-w-[12rem] truncate font-semibold text-foreground">{`“${q}”`}</span>
            <button
              type="button"
              onClick={clearSearch}
              className="rounded-full px-2.5 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
            >
              Clear
            </button>
          </div>
        ) : null}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : filtered.length === 0 && q ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <SearchX className="mx-auto h-10 w-10 text-muted-foreground" />
          <h2 className="mt-4 font-display text-xl font-semibold">{`No exams match “${q}”`}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Try the exam name, an acronym like JAMB or WAEC, or a subject such as Physics.
          </p>
          <Button variant="outline" className="mt-6" onClick={clearSearch}>
            Show all exams
          </Button>
        </div>
      ) : exams.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-muted-foreground" />
          <h2 className="mt-4 font-display text-xl font-semibold">No exams published yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">New exam content will appear here as soon as it is published by the EliteTutor team.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((exam, i) => (
            <motion.div
              key={exam.id}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="rounded-2xl border border-border bg-card p-5 transition-all hover:shadow-card-hover"
            >
              <div className="flex items-start justify-between">
                <h2 className="font-display text-lg font-semibold">{exam.name}</h2>
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-muted-foreground capitalize">
                  {exam.region}
                </span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground line-clamp-2">{exam.description}</p>
              <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" />{exam.subjects?.length ?? 0} subjects</span>
                <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{exam.duration_minutes}min</span>
              </div>

              {exam.subjects && exam.subjects.length > 0 ? (
                <div className="mt-4 flex flex-col gap-1.5">
                  {exam.subjects.slice(0, 4).map((s) => (
                    <Link
                      key={s.id}
                      to="/cbt/$subjectId"
                      params={{ subjectId: s.id }}
                      className="flex items-center justify-between rounded-lg bg-secondary/50 px-3 py-2 text-xs font-medium hover:bg-primary/10 hover:text-primary transition-colors"
                    >
                      <span>{s.name}</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  ))}
                </div>
              ) : (
                <Button size="sm" disabled className="mt-4 w-full">Coming soon</Button>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
