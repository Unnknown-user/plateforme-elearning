"use server";

import { revalidatePath } from "next/cache";
import { assertChanged } from "@/lib/action-error";
import { requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

// Marque une difficulté ou réclamation comme traitée (personnel seulement, contrôlé aussi par la base).
export async function handleIssue(formData: FormData): Promise<void> {
  await requireUser("learners:view");
  const courseId = String(formData.get("courseId") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.rpc("handle_evaluation_issue", { p_id: String(formData.get("issueId") ?? "") });
  assertChanged(error, [{}], "Le signalement n'a pas pu être mis à jour.");
  revalidatePath(`/courses/${courseId}/evaluations`);
}
