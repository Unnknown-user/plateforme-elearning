import { attestationResponse } from "@/lib/attestation-file";
import { getCertificateSettings } from "@/lib/certificate";
import { buildRecord, registerAttestation } from "@/lib/attestation-register";
import { can } from "@/lib/permissions";
import { getCurrentUser } from "@/lib/session";
import { loadTracking } from "@/lib/tracking-data";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Apprenant : sa propre attestation. Personnel : celle d'un apprenant de son organisme (?learner=<id>).
// Dans tous les cas, uniquement si le parcours est terminé.
export async function GET(request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Connexion requise." }, { status: 401 });

  const { courseId } = await params;
  if (!UUID.test(courseId)) return Response.json({ error: "Parcours introuvable." }, { status: 404 });

  let learnerId: string;
  if (user.role === "learner") {
    learnerId = user.id;
  } else {
    const requested = new URL(request.url).searchParams.get("learner") ?? "";
    if (!can(user.role, "reports:export") || !UUID.test(requested)) {
      return Response.json({ error: "Apprenant non précisé." }, { status: 400 });
    }
    learnerId = requested;
  }

  // La base ne renvoie que les données de l'organisme de la personne connectée.
  const data = await loadTracking({ learnerId, courseId });
  const row = data.rows[0];
  if (!row) return Response.json({ error: "Parcours ou apprenant introuvable." }, { status: 404 });
  if (row.tracking.status !== "completed") {
    return Response.json({ error: "L'attestation n'est disponible qu'une fois le parcours terminé." }, { status: 409 });
  }

  const { organization } = user;
  const current = buildRecord(organization, await getCertificateSettings(organization.id), row, data.attempts);
  // Les droits sont vérifiés ci-dessus. Une attestation déjà émise garde son numéro et son contenu.
  const entry = await registerAttestation(organization.id, courseId, learnerId, current);
  const record = entry?.record ?? current;

  return attestationResponse(organization, record, entry);
}
