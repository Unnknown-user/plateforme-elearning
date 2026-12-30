// Registre des attestations : écriture avec la clé « secret » (après les contrôles de la route), lecture par l'administrateur.
import "server-only";
import { fingerprint, type AttestationRecord, type RegisterEntry } from "@/lib/attestation-record";
import { getCertificateSettings } from "@/lib/certificate";
import { TRAINING_NATURE, type CertificateSettings } from "@/lib/certificate-rules";
import { createAdminClient, hasAdminKey } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { formatFamilyFirst } from "@/lib/learner-search";
import type { CurrentUser } from "@/lib/session";
import { loadTracking, type TrackingData, type TrackingRow } from "@/lib/tracking-data";

type Organization = CurrentUser["organization"];
type Row = { course_id: string; learner_id: string; number: string; issued_at: string; record: AttestationRecord; fingerprint: string };
const toEntry = (r: Row) => ({ courseId: r.course_id, learnerId: r.learner_id, number: r.number, issuedAt: r.issued_at, record: r.record, fingerprint: r.fingerprint });

/**
 * Inscrit l'attestation au registre, ou renvoie celle déjà émise (même numéro, même contenu).
 * Renvoie null tant que la migration 0025 n'est pas appliquée ; toute autre erreur interrompt l'émission.
 * À n'appeler qu'après avoir vérifié les droits : organisme, parcours et apprenant sont pris tels quels.
 */
export async function registerAttestation(organizationId: string, courseId: string, learnerId: string, record: AttestationRecord): Promise<RegisterEntry | null> {
  if (!hasAdminKey()) return null;
  const { data, error } = await createAdminClient().rpc("register_attestation", {
    p_org: organizationId, p_course: courseId, p_learner: learnerId, p_record: record, p_fingerprint: fingerprint(record),
  });
  if (error?.code === "PGRST202") return null;
  if (error || !data) throw new Error("L'attestation n'a pas pu être inscrite au registre.");
  return toEntry(data as Row);
}

/** Registre de l'organisme, du plus récent au plus ancien (la base le réserve à l'administrateur). */
export async function loadRegister(): Promise<{ available: boolean; entries: ReturnType<typeof toEntry>[] }> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("attestation_register")
    .select("course_id, learner_id, number, issued_at, record, fingerprint")
    .order("year", { ascending: false })
    .order("seq", { ascending: false })
    .returns<Row[]>();
  return error ? { available: false, entries: [] } : { available: true, entries: (data ?? []).map(toEntry) };
}

/** Contenu d'une attestation à partir du suivi : utilisé à la fin du parcours et au téléchargement. */
export function buildRecord(organization: Organization, settings: CertificateSettings | null, row: TrackingRow, attempts: TrackingData["attempts"]): AttestationRecord {
  const best = new Map<string, number>();
  attempts
    .filter((a) => a.learnerId === row.learner.id)
    .forEach((a) => best.set(a.quizId, Math.max(best.get(a.quizId) ?? 0, a.scorePercent)));
  const record: AttestationRecord = {
    organizationName: organization.name,
    activityNumber: organization.activityNumber,
    signatoryName: organization.signatoryName,
    signatoryTitle: organization.signatoryTitle,
    learnerName: formatFamilyFirst(row.learner.fullName, row.learner.lastName),
    courseTitle: row.course.title,
    plannedMinutes: row.course.durationMinutes,
    timeSeconds: row.tracking.timeSeconds,
    startedAt: row.tracking.startedAt,
    completedAt: row.tracking.completedAt,
    objectives: row.course.objectives,
    quizResults: row.course.quizzes.flatMap((q) => (best.has(q.id) ? [{ title: q.title, bestScore: best.get(q.id)! }] : [])),
  };
  if (!settings) return record;
  // Un parcours n'est « terminé » que quiz réussis : sans quiz, rien n'a été évalué.
  return { ...record, nature: TRAINING_NATURE, assessment: record.quizResults.length ? "passed" : "none", template: settings };
}

/**
 * Inscrit au registre tout parcours terminé qui n'y est pas encore. `data` vient de loadTracking, donc limité
 * par la base à la personne connectée (apprenant) ou à son organisme (personnel).
 * Une erreur est journalisée sans bloquer l'action en cours : le registre rattrape à sa prochaine ouverture.
 */
export async function syncRegister(organization: Organization, data: TrackingData, known: { courseId: string; learnerId: string }[] = []): Promise<void> {
  const done = new Set(known.map((k) => `${k.learnerId}:${k.courseId}`));
  try {
    const settings = await getCertificateSettings(organization.id);
    for (const row of data.rows) {
      if (row.tracking.status !== "completed" || done.has(`${row.learner.id}:${row.course.id}`)) continue;
      await registerAttestation(organization.id, row.course.id, row.learner.id, buildRecord(organization, settings, row, data.attempts));
    }
  } catch (error) {
    console.error("Registre des attestations : inscription impossible.", error);
  }
}

/** À appeler après une action d'apprenant qui peut terminer un parcours (contenu coché, quiz réussi). */
export async function registerMyCompletions(user: CurrentUser): Promise<void> {
  await syncRegister(user.organization, await loadTracking({ learnerId: user.id }));
}

/** Le registre, après rattrapage des parcours déjà terminés (réservé à l'administrateur). */
export async function loadSyncedRegister(organization: Organization) {
  const register = await loadRegister();
  if (!register.available) return register;
  await syncRegister(organization, await loadTracking(), register.entries);
  return loadRegister();
}
