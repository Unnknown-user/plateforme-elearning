import { attestationResponse } from "@/lib/attestation-file";
import { loadRegister } from "@/lib/attestation-register";
import { can } from "@/lib/permissions";
import { getCurrentUser } from "@/lib/session";

// Téléchargement d'une attestation depuis le registre (administrateur). Elle vient du contenu figé :
// elle reste disponible même si le parcours ou la personne a changé depuis.
export async function GET(_request: Request, { params }: { params: Promise<{ number: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Connexion requise." }, { status: 401 });
  if (!can(user.role, "organization:manage")) return Response.json({ error: "Accès refusé." }, { status: 403 });

  const { number } = await params;
  // La base ne renvoie que le registre de l'organisme de la personne connectée.
  const entry = (await loadRegister()).entries.find((e) => e.number === number);
  if (!entry) return Response.json({ error: "Attestation introuvable." }, { status: 404 });
  return attestationResponse(user.organization, entry.record, entry);
}
