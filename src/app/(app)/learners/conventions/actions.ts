"use server";

import { revalidatePath } from "next/cache";
import { assertChanged } from "@/lib/action-error";
import { validatePdf } from "@/lib/content";
import { validateConvention } from "@/lib/convention-rules";
import { requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export type ConventionState = { status: "idle" | "success" | "error"; message: string | null };

export async function addConvention(_prev: ConventionState, formData: FormData): Promise<ConventionState> {
  const user = await requireUser("organization:manage");
  const parsed = validateConvention({
    title: String(formData.get("title") ?? ""),
    courseId: String(formData.get("courseId") ?? ""),
    signedOn: String(formData.get("signedOn") ?? ""),
  });
  if (!parsed.ok) return { status: "error", message: parsed.error };
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { status: "error", message: "Merci de choisir le PDF signé." };
  const problem = validatePdf(file);
  if (problem) return { status: "error", message: problem };

  const supabase = await createClient();
  // Le titre est relu en base (et donc limité à l'organisme), jamais pris dans le formulaire.
  const { data: course } = await supabase.from("courses").select("title").eq("id", parsed.value.courseId).maybeSingle<{ title: string }>();
  if (!course) return { status: "error", message: "Parcours introuvable." };

  const path = `${user.organization.id}/${crypto.randomUUID()}.pdf`;
  const failed: ConventionState = { status: "error", message: "La convention n'a pas pu être enregistrée. Cette fonction demande que la migration 0028 soit appliquée." };
  const upload = await supabase.storage.from("conventions").upload(path, file, { contentType: "application/pdf" });
  if (upload.error) return failed;
  const { error } = await supabase.from("conventions").insert({
    organization_id: user.organization.id,
    course_id: parsed.value.courseId,
    course_title: course.title,
    title: parsed.value.title,
    signed_on: parsed.value.signedOn,
    learner_ids: formData.getAll("learnerId").map(String),
    file_path: path,
  });
  if (error) {
    await supabase.storage.from("conventions").remove([path]);
    return failed;
  }
  revalidatePath("/learners", "layout");
  return { status: "success", message: "Convention enregistrée." };
}

export async function deleteConvention(formData: FormData): Promise<void> {
  await requireUser("organization:manage");
  const supabase = await createClient();
  const { data, error } = await supabase.from("conventions").delete().eq("id", String(formData.get("conventionId") ?? "")).select("file_path");
  assertChanged(error, data, "La convention n'a pas pu être supprimée.");
  const paths = (data ?? []).map((r) => r.file_path as string);
  if (paths.length) await supabase.storage.from("conventions").remove(paths);
  revalidatePath("/learners", "layout");
}
