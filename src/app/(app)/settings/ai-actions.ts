"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { checkApiKey } from "@/lib/ai/generate-course";
import { aiConfigured, deleteApiKey, saveApiKey } from "@/lib/ai/key-store";
import { looksLikeApiKey } from "@/lib/ai/secret-box";

export type KeyState = { error: string | null; saved?: boolean };

export async function saveAiKey(_prev: KeyState, formData: FormData): Promise<KeyState> {
  const user = await requireUser("organization:manage");
  if (!aiConfigured()) return { error: "L'IA n'est pas configurée sur ce serveur (voir le README)." };
  const apiKey = String(formData.get("apiKey") ?? "").trim();
  if (!looksLikeApiKey(apiKey)) return { error: "Ce n'est pas une clé API Anthropic (elle commence par « sk-ant- »)." };
  const problem = await checkApiKey(apiKey);
  if (problem) return { error: problem };
  if (!(await saveApiKey(user.organization.id, apiKey))) return { error: "La clé n'a pas pu être enregistrée." };
  revalidatePath("/", "layout");
  return { error: null, saved: true };
}

export async function removeAiKey(): Promise<void> {
  const user = await requireUser("organization:manage");
  if (!(await deleteApiKey(user.organization.id))) throw new Error("La clé n'a pas pu être supprimée.");
  revalidatePath("/", "layout");
}
