import { useNavigate } from "@tanstack/react-router";
import { Check, Loader2, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

type SchoolOption = { id: string; name: string; school_type: string | null };
type ExamOption = { id: string; name: string };

const SCHOOL_TYPES = [
  { value: "all", label: "All institutions" },
  { value: "university", label: "University" },
  { value: "polytechnic", label: "Polytechnic" },
  { value: "college_of_education", label: "College of Education" },
];

/** "Your Feed" panel: pick a school to jump to its page, and customise followed exams. */
export function FeedPanel() {
  const navigate = useNavigate();
  const { user, profile, refresh } = useAuth();

  const [schools, setSchools] = useState<SchoolOption[]>([]);
  const [exams, setExams] = useState<ExamOption[]>([]);
  const [selectedExamIds, setSelectedExamIds] = useState<string[]>([]);
  const [schoolType, setSchoolType] = useState("all");
  const [schoolId, setSchoolId] = useState("");

  const [customiseOpen, setCustomiseOpen] = useState(false);
  const [draftExamIds, setDraftExamIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const [{ data: schoolRows }, { data: examRows }] = await Promise.all([
        supabase.from("schools").select("id, name, school_type").order("name").limit(300),
        supabase.from("exams").select("id, name").order("name"),
      ]);
      setSchools((schoolRows ?? []) as SchoolOption[]);
      setExams((examRows ?? []) as ExamOption[]);
    })();
  }, []);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("selected_exam_ids")
        .eq("id", user.id)
        .maybeSingle();
      setSelectedExamIds(((data?.selected_exam_ids as string[] | null) ?? []).filter(Boolean));
    })();
  }, [user, profile]);

  const filteredSchools = useMemo(
    () => (schoolType === "all" ? schools : schools.filter((school) => school.school_type === schoolType)),
    [schools, schoolType],
  );

  const selectedSchool = schools.find((school) => school.id === schoolId) ?? null;
  const followedExams = exams.filter((exam) => selectedExamIds.includes(exam.id));

  const openCustomise = () => {
    setDraftExamIds(selectedExamIds);
    setCustomiseOpen(true);
  };

  const toggleExam = (id: string) =>
    setDraftExamIds((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );

  const saveCustomise = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ selected_exam_ids: draftExamIds })
      .eq("id", user.id);
    setSaving(false);
    if (error) {
      toast.error("Your feed preferences couldn't be saved.");
      return;
    }
    setSelectedExamIds(draftExamIds);
    setCustomiseOpen(false);
    toast.success("Feed updated");
    void refresh();
  };

  return (
    <section className="mt-8" aria-labelledby="your-feed-heading">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id="your-feed-heading" className="font-display text-lg font-bold text-foreground">
          Your Feed
        </h2>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={openCustomise}
          className="gap-2 rounded-full border-border font-semibold"
        >
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          Customise
        </Button>
      </div>

      <div className="rounded-3xl border border-border bg-card p-5">
        <p className="text-sm font-medium text-foreground">
          Select a school to get their latest information
        </p>

        {followedExams.length > 0 ? (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-muted-foreground">Following:</span>
            {followedExams.map((exam) => (
              <span
                key={exam.id}
                className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary"
              >
                {exam.name}
              </span>
            ))}
          </div>
        ) : null}

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="feed-school-type" className="sr-only">
              Institution type
            </label>
            <Select
              value={schoolType}
              onValueChange={(value) => {
                setSchoolType(value);
                setSchoolId("");
              }}
            >
              <SelectTrigger id="feed-school-type" className="h-12 rounded-xl bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SCHOOL_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label htmlFor="feed-school" className="sr-only">
              School
            </label>
            <Select value={schoolId} onValueChange={setSchoolId}>
              <SelectTrigger id="feed-school" className="h-12 rounded-xl bg-background">
                <SelectValue placeholder="School" />
              </SelectTrigger>
              <SelectContent>
                {filteredSchools.length === 0 ? (
                  <p className="px-2 py-4 text-center text-sm text-muted-foreground">No schools listed yet.</p>
                ) : (
                  filteredSchools.map((school) => (
                    <SelectItem key={school.id} value={school.id}>
                      {school.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          type="button"
          disabled={!selectedSchool}
          onClick={() => {
            if (!selectedSchool) return;
            navigate({ to: "/schools", search: { q: selectedSchool.name } });
          }}
          className="mt-4 h-11 rounded-full px-5 font-semibold"
        >
          Go to page
        </Button>
      </div>

      <Dialog open={customiseOpen} onOpenChange={setCustomiseOpen}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto rounded-3xl sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">Customise your feed</DialogTitle>
            <DialogDescription>
              Pick the exams you&apos;re preparing for. We&apos;ll highlight them across your dashboard.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-wrap gap-2 py-2">
            {exams.length === 0 ? (
              <p className="text-sm text-muted-foreground">No exams have been added yet.</p>
            ) : (
              exams.map((exam) => {
                const picked = draftExamIds.includes(exam.id);
                return (
                  <button
                    key={exam.id}
                    type="button"
                    aria-pressed={picked}
                    onClick={() => toggleExam(exam.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-sm font-medium transition-colors",
                      picked
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:border-primary/40",
                    )}
                  >
                    {picked ? <Check className="size-3.5" aria-hidden="true" /> : null}
                    {exam.name}
                  </button>
                );
              })
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCustomiseOpen(false)}
              className="rounded-full"
            >
              Cancel
            </Button>
            <Button type="button" onClick={() => void saveCustomise()} disabled={saving} className="rounded-full">
              {saving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              Save preferences
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
