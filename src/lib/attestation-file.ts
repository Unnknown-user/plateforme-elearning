// Fabrique le PDF d'une attestation à partir de son contenu (figé au registre, ou courant sans registre).
import "server-only";
import { generateAttestation } from "@/lib/attestation";
import type { AttestationRecord, RegisterEntry } from "@/lib/attestation-record";
import type { CurrentUser } from "@/lib/session";
import { createAdminClient, hasAdminKey } from "@/lib/supabase/admin";
import { slugify } from "@/lib/tracking";

/** Télécharge le logo de l'organisme (uniquement depuis notre stockage) pour l'insérer dans le PDF. */
async function fetchLogo(logoUrl: string | null) {
  const allowedPrefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/logos/`;
  if (!logoUrl || !logoUrl.startsWith(allowedPrefix)) return null;
  try {
    const res = await fetch(logoUrl, { signal: AbortSignal.timeout(4000) });
    const type = res.headers.get("content-type");
    if (!res.ok || (type !== "image/png" && type !== "image/jpeg")) return null; // WebP non pris en charge par le PDF
    const bytes = new Uint8Array(await res.arrayBuffer());
    if (bytes.byteLength > 1_048_576) return null;
    return { bytes, type: type === "image/png" ? ("png" as const) : ("jpg" as const) };
  } catch {
    return null;
  }
}

/**
 * Image de signature, lue par le serveur seul (les apprenants n'ont pas le droit de la télécharger, migration 0030),
 * et uniquement dans le dossier de l'organisme de la personne connectée.
 */
async function fetchSignature(organizationId: string, path: string | null | undefined) {
  if (!path || !path.startsWith(`${organizationId}/signature-`)) return null;
  if (!hasAdminKey()) return null;
  const { data } = await createAdminClient().storage.from("course-files").download(path);
  if (!data) return null;
  return { bytes: new Uint8Array(await data.arrayBuffer()), type: path.endsWith(".png") ? ("png" as const) : ("jpg" as const) };
}

/** Réponse de téléchargement. Le logo et la couleur sont ceux d'aujourd'hui ; le reste vient du contenu fourni. */
export async function attestationResponse(
  organization: CurrentUser["organization"],
  record: AttestationRecord,
  entry: RegisterEntry | null,
): Promise<Response> {
  const pdf = await generateAttestation({
    organization: {
      name: record.organizationName,
      activityNumber: record.activityNumber,
      signatoryName: record.signatoryName,
      signatoryTitle: record.signatoryTitle,
      primaryColor: organization.primaryColor,
      logo: await fetchLogo(organization.logoUrl),
    },
    learnerName: record.learnerName,
    courseTitle: record.courseTitle,
    plannedMinutes: record.plannedMinutes,
    timeSeconds: record.timeSeconds,
    startedAt: record.startedAt,
    completedAt: record.completedAt,
    objectives: record.objectives,
    quizResults: record.quizResults,
    issuedAt: entry ? new Date(entry.issuedAt) : new Date(),
    nature: record.nature,
    assessment: record.assessment === "passed" ? "Acquis atteints (quiz réussis)" : record.assessment === "none" ? "Parcours sans évaluation des acquis" : undefined,
    title: record.template?.title,
    intro: record.template?.intro,
    footer: record.template?.footer,
    showTime: record.template?.showTime,
    signature: await fetchSignature(organization.id, record.template?.signaturePath),
    register: entry ? { number: entry.number, fingerprint: entry.fingerprint } : undefined,
  });

  const filename = `attestation-${slugify(record.learnerName)}-${slugify(record.courseTitle)}.pdf`;
  return new Response(pdf as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
