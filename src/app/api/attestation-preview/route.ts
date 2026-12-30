import { attestationResponse } from "@/lib/attestation-file";
import type { AttestationRecord } from "@/lib/attestation-record";
import { getCertificateSettings } from "@/lib/certificate";
import { TRAINING_NATURE } from "@/lib/certificate-rules";
import { can } from "@/lib/permissions";
import { getCurrentUser } from "@/lib/session";

// Exemple fictif avec le modèle actuel de l'organisme. N'est pas inscrit au registre (administrateur).
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Connexion requise." }, { status: 401 });
  if (!can(user.role, "organization:manage")) return Response.json({ error: "Accès refusé." }, { status: 403 });

  const { organization } = user;
  const settings = await getCertificateSettings(organization.id);
  const now = new Date().toISOString();
  const record: AttestationRecord = {
    organizationName: organization.name,
    activityNumber: organization.activityNumber,
    signatoryName: organization.signatoryName,
    signatoryTitle: organization.signatoryTitle,
    learnerName: "EXEMPLE Camille",
    courseTitle: "Parcours d'exemple",
    plannedMinutes: 90,
    timeSeconds: 5100,
    startedAt: now,
    completedAt: now,
    objectives: ["Premier objectif pédagogique", "Deuxième objectif pédagogique"],
    quizResults: [{ title: "Quiz d'exemple", bestScore: 90 }],
    ...(settings ? { nature: TRAINING_NATURE, assessment: "passed" as const, template: settings } : {}),
  };
  return attestationResponse(organization, record, null);
}
