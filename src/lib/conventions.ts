// Lecture des conventions (côté serveur). La base les réserve à l'administrateur.
import { createClient } from "@/lib/supabase/server";
import type { Convention } from "@/lib/convention-rules";

type Row = { id: string; course_id: string; course_title: string; title: string; signed_on: string | null; learner_ids: string[]; file_path: string };

/** `available` est faux tant que la migration 0028 n'est pas appliquée. */
export async function loadConventions(): Promise<{ available: boolean; items: Convention[] }> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("conventions")
    .select("id, course_id, course_title, title, signed_on, learner_ids, file_path")
    .order("created_at", { ascending: false })
    .returns<Row[]>();
  if (error) return { available: false, items: [] };
  return {
    available: true,
    items: (data ?? []).map((r) => ({ id: r.id, courseId: r.course_id, courseTitle: r.course_title, title: r.title, signedOn: r.signed_on, learnerIds: r.learner_ids, filePath: r.file_path })),
  };
}

/** Option de l'organisme (migration 0029). Faux par défaut, et si la colonne n'existe pas encore. */
export async function trainsExternalClients(organizationId: string): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("organizations")
    .select("trains_external_clients")
    .eq("id", organizationId)
    .maybeSingle<{ trains_external_clients: boolean }>();
  return !error && Boolean(data?.trains_external_clients);
}
