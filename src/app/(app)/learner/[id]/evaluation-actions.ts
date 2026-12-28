"use server";

import { revalidatePath } from "next/cache";
import { validateEvaluation } from "@/lib/evaluation";
import { requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export type EvaluationState = { status: "idle" | "success" | "error"; message: string | null };

// Évaluation à chaud : la base vérifie que c'est un apprenant ayant accès au parcours, et une seule réponse par parcours.
export async function submitEvaluation(courseId: string, _prev: EvaluationState, formData: FormData): Promise<EvaluationState> {
  await requireUser("course:take");
  const parsed = validateEvaluation({
    ratings: Array.from({ length: 7 }, (_, i) => (formData.get(`q${i}`) as string | null) ?? null),
    recommend: (formData.get("recommend") as string | null) ?? null,
    helped: String(formData.get("helped") ?? ""),
    improve: String(formData.get("improve") ?? ""),
    issue: String(formData.get("issue") ?? ""),
  });
  if (!parsed.ok) return { status: "error", message: parsed.error };

  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_course_evaluation", {
    p_course: courseId,
    p_ratings: parsed.value.ratings,
    p_recommend: parsed.value.recommend,
    p_helped: parsed.value.helped,
    p_improve: parsed.value.improve,
    p_issue: parsed.value.issue,
  });
  if (error) {
    if (error.message.includes("already_submitted")) return { status: "error", message: "Vous avez déjà évalué cette formation." };
    return { status: "error", message: "Votre évaluation n'a pas pu être enregistrée. Réessayez dans un instant." };
  }
  revalidatePath(`/learner/${courseId}`);
  return { status: "success", message: "Merci, votre avis a bien été enregistré." };
}
