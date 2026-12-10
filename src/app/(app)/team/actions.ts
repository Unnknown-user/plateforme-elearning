"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { createAdminClient, hasAdminKey } from "@/lib/supabase/admin";
import { coursesToRemind, REMINDER_COOLDOWN_HOURS } from "@/lib/team";
import { loadTeamProgress } from "@/lib/team-data";

export type RemindState = { error: string | null; message: string | null };

const fail = (error: string): RemindState => ({ error, message: null });

/**
 * Relance une personne de l'équipe, pour un parcours ou pour tous ses parcours non terminés.
 * La personne visée n'est jamais prise sur parole : « loadTeamProgress » ne renvoie que les gens
 * dont le manager est la personne connectée, avec leurs parcours réellement inscrits.
 */
export async function remindMember(_prev: RemindState, formData: FormData): Promise<RemindState> {
  const manager = await requireUser();
  if (!hasAdminKey()) return fail("La clé « secret » n'est pas configurée sur ce serveur (voir le README).");

  const userId = String(formData.get("userId") ?? "");
  const courseId = String(formData.get("courseId") ?? "") || undefined;

  const member = (await loadTeamProgress(manager)).find((m) => m.id === userId);
  if (!member) return fail("Cette personne ne fait pas partie de votre équipe.");

  const service = createAdminClient();
  const since = new Date(Date.now() - REMINDER_COOLDOWN_HOURS * 3_600_000).toISOString();
  const { data: recent } = await service
    .from("reminders")
    .select("course_id")
    .eq("organization_id", manager.organization.id)
    .eq("learner_id", member.id)
    .gte("created_at", since)
    .returns<{ course_id: string }[]>();
  const recentlyReminded = new Set((recent ?? []).map((r) => r.course_id));

  const targets = coursesToRemind(
    member.courses.map((c) => ({ courseId: c.courseId, status: c.tracking.status })),
    recentlyReminded,
    courseId,
  );
  if (targets.length === 0) {
    return fail(
      courseId
        ? "Rien à relancer : ce parcours est terminé ou la personne a déjà été relancée aujourd'hui."
        : "Rien à relancer : tout est terminé ou la personne a déjà été relancée aujourd'hui.",
    );
  }

  const { error } = await service.from("reminders").insert(
    targets.map((id) => ({
      organization_id: manager.organization.id,
      learner_id: member.id,
      course_id: id,
      sent_by: manager.id,
      sender_name: manager.fullName,
    })),
  );
  if (error) return fail("La relance n'a pas pu être envoyée.");

  revalidatePath("/team");
  return { error: null, message: targets.length > 1 ? `${targets.length} relances envoyées.` : "Relance envoyée." };
}
