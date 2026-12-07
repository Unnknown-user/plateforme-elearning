"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { estimateCostUsd, parseCourseDraft, type CourseDraft } from "@/lib/ai/course-draft";
import { generateCourse, type Source } from "@/lib/ai/generate-course";
import { getApiKey } from "@/lib/ai/key-store";
import { validatePdf } from "@/lib/content";
import type { FormState } from "./actions";

const TEXT_MIN = 200;
const TEXT_MAX = 100_000;

export async function createCourseWithAi(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("course:manage");

  let source: Source;
  const file = formData.get("file");
  const text = String(formData.get("text") ?? "").trim();
  if (file instanceof File && file.size > 0) {
    const problem = validatePdf(file);
    if (problem) return { error: problem };
    source = { kind: "pdf", base64: Buffer.from(await file.arrayBuffer()).toString("base64") };
  } else if (text.length >= TEXT_MIN) {
    if (text.length > TEXT_MAX) return { error: "Le texte est trop long. Découpez-le en plusieurs parcours." };
    source = { kind: "text", text };
  } else {
    return { error: `Déposez un PDF, ou collez un texte d'au moins ${TEXT_MIN} caractères.` };
  }

  const apiKey = await getApiKey(user.organization.id);
  if (!apiKey) return { error: "Aucune clé API n'est enregistrée pour votre organisme (Paramètres de l'organisme)." };

  const audience = String(formData.get("audience") ?? "").trim().slice(0, 200);
  const generation = await generateCourse(apiKey, source, audience);
  if (!generation.ok) return { error: generation.error };
  const draft = parseCourseDraft(generation.data);
  if (!draft.ok) return { error: draft.error };

  const courseId = await saveDraft(draft.value, user.organization.id, user.id);
  if (!courseId) return { error: "Le parcours a été généré mais n'a pas pu être enregistré." };

  revalidatePath("/courses");
  redirect(`/courses/${courseId}?cout=${estimateCostUsd(generation.usage).toFixed(2)}`);
}

/** Enregistre la proposition en BROUILLON, avec les droits de la personne connectée (règles RLS). */
async function saveDraft(draft: CourseDraft, organizationId: string, authorId: string): Promise<string | null> {
  const supabase = await createClient();
  const org = { organization_id: organizationId };

  const insert = async (table: string, row: Record<string, unknown>): Promise<string> => {
    const { data, error } = await supabase.from(table).insert(row).select("id").single<{ id: string }>();
    if (error || !data) throw new Error(`Enregistrement impossible (${table}).`);
    return data.id;
  };

  let courseId: string | null = null;
  try {
    courseId = await insert("courses", {
      ...org,
      title: draft.title,
      description: draft.description,
      objectives: draft.objectives.join("\n").slice(0, 2000),
      duration_minutes: draft.durationMinutes,
      status: "draft",
      ai_generated: true,
      created_by: authorId,
    });

    let moduleId = "";
    for (const [m, courseModule] of draft.modules.entries()) {
      moduleId = await insert("modules", { ...org, course_id: courseId, title: courseModule.title, position: m + 1 });
      for (const [c, content] of courseModule.contents.entries()) {
        await insert("contents", { ...org, module_id: moduleId, type: "text", title: content.title, body: content.body, position: c + 1 });
      }
    }

    if (draft.quiz) {
      const quizId = await insert("quizzes", { ...org, module_id: moduleId, title: draft.quiz.title });
      for (const [q, question] of draft.quiz.questions.entries()) {
        const questionId = await insert("questions", {
          ...org, quiz_id: quizId, type: question.type, prompt: question.prompt, explanation: question.explanation, position: q + 1,
        });
        for (const [i, choice] of question.choices.entries()) {
          const choiceId = await insert("choices", { ...org, question_id: questionId, label: choice.label, position: i + 1 });
          const { error } = await supabase.from("choice_keys").insert({ ...org, choice_id: choiceId, is_correct: choice.isCorrect });
          if (error) throw new Error("Enregistrement impossible (réponses).");
        }
      }
    }
    return courseId;
  } catch {
    // Pas de parcours à moitié créé : la suppression entraîne modules, contenus et quiz.
    if (courseId) await supabase.from("courses").delete().eq("id", courseId);
    return null;
  }
}
