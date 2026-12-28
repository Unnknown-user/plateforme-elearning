// Lecture des évaluations à chaud depuis la base (côté serveur). Le personnel n'accède jamais à la table :
// seules les fonctions de la migration 0023 renvoient des résultats agrégés ou des commentaires sans nom.
import type { EvaluationRow } from "@/lib/evaluation";
import { createClient } from "@/lib/supabase/server";

/** « done » : déjà évaluée · « todo » : à proposer · « unavailable » : migration 0023 pas encore appliquée. */
export async function myEvaluationState(courseId: string, learnerId: string): Promise<"done" | "todo" | "unavailable"> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("course_evaluations").select("id").eq("course_id", courseId).eq("learner_id", learnerId).maybeSingle();
  if (error) return "unavailable";
  return data ? "done" : "todo";
}

export type EvaluationResults = {
  available: boolean;
  responses: number;
  recommendYes: number;
  averages: number[];
  comments: { createdAt: string; helped: string | null; improve: string | null }[];
  issues: { id: string; createdAt: string; learnerName: string; issue: string; handledAt: string | null }[];
};

export async function loadEvaluationResults(courseId: string): Promise<EvaluationResults> {
  const empty: EvaluationResults = { available: false, responses: 0, recommendYes: 0, averages: [], comments: [], issues: [] };
  const supabase = await createClient();
  const [stats, comments, issues] = await Promise.all([
    supabase.rpc("evaluation_stats", { p_course: courseId }),
    supabase.rpc("evaluation_comments", { p_course: courseId }),
    supabase.rpc("evaluation_issues", { p_course: courseId }),
  ]);
  if (stats.error) return empty;
  const row = (stats.data as { responses: number; recommend_yes: number; averages: (number | string)[] | null }[] | null)?.[0];
  return {
    available: true,
    responses: Number(row?.responses ?? 0),
    recommendYes: Number(row?.recommend_yes ?? 0),
    averages: (row?.averages ?? []).map(Number),
    comments: ((comments.data ?? []) as { created_at: string; helped: string | null; improve: string | null }[]).map((c) => ({ createdAt: c.created_at, helped: c.helped, improve: c.improve })),
    issues: ((issues.data ?? []) as { id: string; created_at: string; learner_name: string; issue: string; handled_at: string | null }[]).map((i) => ({
      id: i.id, createdAt: i.created_at, learnerName: i.learner_name, issue: i.issue, handledAt: i.handled_at,
    })),
  };
}

/** Toutes les évaluations de l'organisme, sans nom (export et récapitulatif). Vide si la migration 0024 manque. */
export async function loadEvaluationRows(): Promise<EvaluationRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("evaluation_rows");
  if (error || !data) return [];
  return (data as { course_id: string; created_at: string; ratings: number[]; recommend: boolean; helped: string | null; improve: string | null; has_issue: boolean }[]).map((r) => ({
    courseId: r.course_id, createdAt: r.created_at, ratings: r.ratings, recommend: r.recommend, helped: r.helped, improve: r.improve, hasIssue: r.has_issue,
  }));
}
