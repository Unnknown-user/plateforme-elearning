// Lecture des convocations (côté serveur). La base limite : sa propre ligne pour l'apprenant, l'organisme pour le personnel.
import { createClient } from "@/lib/supabase/server";
import type { Convocation, ConvocationRecord } from "@/lib/convocation";

type Row = { id: string; course_id: string; learner_id: string; record: ConvocationRecord; convoked_at: string; acknowledged_at: string | null };

/** `available` est faux tant que la migration 0027 n'est pas appliquée. */
export async function loadConvocations(filter: { id?: string; learnerId?: string; courseId?: string } = {}): Promise<{ available: boolean; items: Convocation[] }> {
  const supabase = await createClient();
  let query = supabase.from("convocations").select("id, course_id, learner_id, record, convoked_at, acknowledged_at").order("convoked_at", { ascending: false });
  if (filter.id) query = query.eq("id", filter.id);
  if (filter.learnerId) query = query.eq("learner_id", filter.learnerId);
  if (filter.courseId) query = query.eq("course_id", filter.courseId);
  const { data, error } = await query.returns<Row[]>();
  if (error) return { available: false, items: [] };
  return {
    available: true,
    items: (data ?? []).map((r) => ({ id: r.id, courseId: r.course_id, learnerId: r.learner_id, record: r.record, convokedAt: r.convoked_at, acknowledgedAt: r.acknowledged_at })),
  };
}
