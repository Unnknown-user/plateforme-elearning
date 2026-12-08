"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { coursesToAssign } from "@/lib/users-rules";

/** Bouton « + » du suivi : inscrit un apprenant à un ou plusieurs parcours publiés. */
export async function addCoursesToLearner(formData: FormData): Promise<void> {
  const user = await requireUser("course:manage");
  const supabase = await createClient();
  const learnerId = String(formData.get("learnerId") ?? "");
  const { data: published } = await supabase.from("courses").select("id").eq("status", "published").returns<{ id: string }[]>();
  const courseIds = coursesToAssign("learner", formData.getAll("courseId").map(String), published ?? []);
  if (courseIds.length === 0) return;
  // La base refuse un compte qui n'est pas apprenant ou qui appartient à un autre organisme.
  const { error } = await supabase.from("enrollments").upsert(
    courseIds.map((courseId) => ({ organization_id: user.organization.id, course_id: courseId, learner_id: learnerId, enrolled_by: user.id })),
    { onConflict: "course_id,learner_id", ignoreDuplicates: true },
  );
  if (error) throw new Error("Les inscriptions n'ont pas pu être enregistrées.");
  revalidatePath("/learners");
  revalidatePath("/dashboard");
}
