"use server";

import { revalidatePath } from "next/cache";
import { answerQuestion, searchTerms, type Answer } from "@/lib/ai/answer-question";
import {
  createRateLimiter, groupBySource, MAX_DOCUMENTS, PASSAGES_PER_QUESTION, QUESTION_MAX, QUESTIONS_PER_HOUR, trimHistory,
} from "@/lib/ai/assistant-rules";
import { extractPdfPages } from "@/lib/ai/extract-pdf";
import { MAX_PASSAGES_PER_DOCUMENT, toPassages, type Passage } from "@/lib/ai/passages";
import { getApiKey } from "@/lib/ai/key-store";
import { assertChanged } from "@/lib/action-error";
import { validatePdf, validateTitle } from "@/lib/content";
import { requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "../courses/actions";

const allow = createRateLimiter(QUESTIONS_PER_HOUR, 3_600_000);
const NOT_FOUND = "Je n'ai rien trouvé à ce sujet dans les documents de l'entreprise. Contactez le service RH ou votre responsable.";

/** Rien n'est enregistré : ni la question, ni la réponse. */
export async function askAssistant(history: unknown, rawQuestion: string): Promise<Answer> {
  const user = await requireUser();
  const question = String(rawQuestion ?? "").trim().slice(0, QUESTION_MAX);
  if (!question) return { ok: false, error: "Écrivez votre question." };

  const apiKey = await getApiKey(user.organization.id);
  if (!apiKey) return { ok: false, error: "L'assistant n'est pas encore activé pour votre organisation." };
  if (!allow(user.id, Date.now())) return { ok: false, error: "Vous avez atteint la limite de questions pour cette heure." };

  const turns = trimHistory(history);
  let terms: string;
  try {
    terms = await searchTerms(apiKey, turns, question);
  } catch {
    return { ok: false, error: "La clé API est refusée par Anthropic. Prévenez votre administrateur." };
  }

  // Recherche avec les droits de la personne : un apprenant ne retrouve que ses formations.
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("search_knowledge", { p_query: terms, p_limit: PASSAGES_PER_QUESTION });
  if (error) return { ok: false, error: "La recherche dans les documents a échoué." };
  const passages = (data ?? []) as { source: string; content: string }[];
  if (passages.length === 0) return { ok: true, text: NOT_FOUND, sources: [] };

  return answerQuestion(apiKey, user.organization.name, groupBySource(passages), turns, question);
}

export type SearchResult = { ok: true; passages: { source: string; content: string }[] } | { ok: false; error: string };

/** Recherche sans IA (gratuite), avec les droits de la personne. Rien n'est enregistré. */
export async function searchDocuments(rawQuery: string): Promise<SearchResult> {
  await requireUser();
  const query = String(rawQuery ?? "").trim().slice(0, 200);
  if (!query) return { ok: true, passages: [] };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("search_knowledge", { p_query: query, p_limit: 8 });
  if (error) return { ok: false, error: "La recherche a échoué. Réessayez." };
  return { ok: true, passages: (data ?? []) as { source: string; content: string }[] };
}

export async function addDocument(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("organization:manage");
  const title = validateTitle(String(formData.get("title") ?? ""), "Le titre du document");
  if (!title.ok) return { error: title.error };

  const file = formData.get("file");
  const body = String(formData.get("body") ?? "").trim();
  let passages: Passage[];

  if (file instanceof File && file.size > 0) {
    const problem = validatePdf(file);
    if (problem) return { error: problem };
    const pages = await extractPdfPages(new Uint8Array(await file.arrayBuffer()));
    if (!pages) return { error: "Ce PDF n'a pas pu être lu." };
    passages = toPassages(pages, true);
    if (passages.reduce((total, p) => total + p.content.length, 0) < 100) {
      return { error: "Ce PDF ne contient pas de texte (document scanné). Déposez une version avec du texte sélectionnable." };
    }
  } else if (body) {
    passages = toPassages([body], false);
  } else {
    return { error: "Ajoutez un PDF ou un texte." };
  }
  if (passages.length > MAX_PASSAGES_PER_DOCUMENT) return { error: "Ce document est trop volumineux. Découpez-le." };

  const supabase = await createClient();
  const { count } = await supabase.from("knowledge_documents").select("id", { count: "exact", head: true });
  if ((count ?? 0) >= MAX_DOCUMENTS) return { error: `Maximum ${MAX_DOCUMENTS} documents.` };

  const org = { organization_id: user.organization.id };
  const { data: document, error } = await supabase
    .from("knowledge_documents")
    .insert({ ...org, title: title.value })
    .select("id")
    .single<{ id: string }>();
  if (error || !document) return { error: "Le document n'a pas pu être ajouté." };

  const rows = passages.map((p, i) => ({ ...org, document_id: document.id, position: i + 1, page: p.page, content: p.content }));
  for (let i = 0; i < rows.length; i += 200) {
    const { error: insertError } = await supabase.from("knowledge_passages").insert(rows.slice(i, i + 200));
    if (insertError) {
      await supabase.from("knowledge_documents").delete().eq("id", document.id); // pas de document à moitié enregistré
      return { error: "Le document n'a pas pu être ajouté." };
    }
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
    .select("id");
  assertChanged(error, data, "Le document n'a pas pu être supprimé.");
  revalidatePath("/assistant");
}
