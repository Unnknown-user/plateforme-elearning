"use server";

import { revalidatePath } from "next/cache";
import { answerQuestion, type Answer, type KnowledgeSource } from "@/lib/ai/answer-question";
import {
  courseToText, createRateLimiter, MAX_DOCUMENTS, MAX_PDF_BYTES, MAX_PDF_DOCUMENTS, MAX_TEXT_CHARS, QUESTION_MAX, QUESTIONS_PER_HOUR, trimHistory,
} from "@/lib/ai/assistant-rules";
import { getApiKey } from "@/lib/ai/key-store";
import { assertChanged } from "@/lib/action-error";
import { validatePdf, validateTitle } from "@/lib/content";
import { requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "../courses/actions";

const allow = createRateLimiter(QUESTIONS_PER_HOUR, 3_600_000);

/** Rien n'est enregistré : ni la question, ni la réponse. */
export async function askAssistant(history: unknown, rawQuestion: string): Promise<Answer> {
  const user = await requireUser();
  const question = String(rawQuestion ?? "").trim().slice(0, QUESTION_MAX);
  if (!question) return { ok: false, error: "Écrivez votre question." };

  const apiKey = await getApiKey(user.organization.id);
  if (!apiKey) return { ok: false, error: "L'assistant n'est pas encore activé pour votre organisation." };
  if (!allow(user.id, Date.now())) return { ok: false, error: "Vous avez atteint la limite de questions pour cette heure." };

  const sources = await loadSources();
  if (sources.length === 0) return { ok: false, error: "Aucun document n'est encore disponible pour répondre." };
  return answerQuestion(apiKey, user.organization.name, sources, trimHistory(history), question);
}

/** Les lectures se font avec les droits de la personne : un apprenant n'a que ses formations. */
async function loadSources(): Promise<KnowledgeSource[]> {
  const supabase = await createClient();
  const [documents, courses] = await Promise.all([
    supabase
      .from("knowledge_documents")
      .select("title, body, file_path")
      .order("created_at")
      .returns<{ title: string; body: string | null; file_path: string | null }[]>(),
    supabase
      .from("courses")
      .select("title, modules(title, contents(title, body))")
      .eq("status", "published")
      .order("title")
      .returns<{ title: string; modules: { title: string; contents: { title: string; body: string | null }[] }[] }[]>(),
  ]);

  const sources: KnowledgeSource[] = [];
  let pdfCount = 0;
  let textChars = 0;
  const addText = (title: string, text: string) => {
    if (!text || textChars + text.length > MAX_TEXT_CHARS) return;
    textChars += text.length;
    sources.push({ kind: "text", title, text });
  };

  for (const doc of documents.data ?? []) {
    if (doc.body) addText(doc.title, doc.body);
    else if (doc.file_path && pdfCount < MAX_PDF_DOCUMENTS) {
      const { data } = await supabase.storage.from("knowledge").download(doc.file_path);
      if (!data) continue;
      pdfCount += 1;
      sources.push({ kind: "pdf", title: doc.title, base64: Buffer.from(await data.arrayBuffer()).toString("base64") });
    }
  }
  for (const course of courses.data ?? []) addText(`Formation : ${course.title}`, courseToText(course));
  return sources.slice(0, MAX_DOCUMENTS);
}

export async function addDocument(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("organization:manage");
  const title = validateTitle(String(formData.get("title") ?? ""), "Le titre du document");
  if (!title.ok) return { error: title.error };

  const supabase = await createClient();
  const file = formData.get("file");
  const body = String(formData.get("body") ?? "").trim();
  let row: { body: string } | { file_path: string };

  if (file instanceof File && file.size > 0) {
    const problem = validatePdf(file);
    if (problem) return { error: problem };
    if (file.size > MAX_PDF_BYTES) return { error: "Pour l'assistant, chaque PDF est limité à 4 Mo. Déposez les chapitres utiles." };
    const { count } = await supabase.from("knowledge_documents").select("id", { count: "exact", head: true }).not("file_path", "is", null);
    if ((count ?? 0) >= MAX_PDF_DOCUMENTS) return { error: `Maximum ${MAX_PDF_DOCUMENTS} PDF. Retirez-en un, ou collez le texte utile.` };
    const path = `${user.organization.id}/${crypto.randomUUID()}.pdf`;
    const upload = await supabase.storage.from("knowledge").upload(path, file, { contentType: "application/pdf" });
    if (upload.error) return { error: "Le PDF n'a pas pu être envoyé." };
    row = { file_path: path };
  } else if (body) {
    if (body.length > 50000) return { error: "Le texte est trop long." };
    row = { body };
  } else {
    return { error: "Ajoutez un PDF ou un texte." };
  }

  const { error } = await supabase.from("knowledge_documents").insert({ organization_id: user.organization.id, title: title.value, ...row });
  if (error) {
    if ("file_path" in row) await supabase.storage.from("knowledge").remove([row.file_path]);
    return { error: "Le document n'a pas pu être ajouté." };
  }
  revalidatePath("/assistant");
  return { error: null, saved: true };
}

export async function deleteDocument(formData: FormData): Promise<void> {
  await requireUser("organization:manage");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("knowledge_documents")
    .delete()
    .eq("id", String(formData.get("documentId") ?? ""))
    .select("file_path")
    .returns<{ file_path: string | null }[]>();
  assertChanged(error, data, "Le document n'a pas pu être supprimé.");
  const path = data?.[0]?.file_path;
  if (path) await supabase.storage.from("knowledge").remove([path]);
  revalidatePath("/assistant");
}
