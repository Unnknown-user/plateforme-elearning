import { loadSyncedRegister } from "@/lib/attestation-register";
import { toCsv } from "@/lib/csv";
import { splitFamilyFirst } from "@/lib/learner-search";
import { can } from "@/lib/permissions";
import { getCurrentUser } from "@/lib/session";
import { formatDateFr } from "@/lib/tracking";

// Export CSV du registre des attestations (administrateur).
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Connexion requise." }, { status: 401 });
  if (!can(user.role, "organization:manage")) return Response.json({ error: "Accès refusé." }, { status: 403 });

  const { entries } = await loadSyncedRegister(user.organization);
  const csv = toCsv(
    ["Numéro", "Inscrite le", "Nom", "Prénom", "Parcours", "Durée prévue (minutes)", "Temps de connexion (minutes)", "Terminé le", "Résultats aux quiz", "Signataire", "Empreinte"],
    entries.map(({ number, issuedAt, record: r, fingerprint }) => [
      number, formatDateFr(issuedAt), splitFamilyFirst(r.learnerName).family, splitFamilyFirst(r.learnerName).given, r.courseTitle, r.plannedMinutes, Math.round(r.timeSeconds / 60),
      r.completedAt ? formatDateFr(r.completedAt) : null,
      r.quizResults.map((q) => `${q.title} : ${q.bestScore} %`).join(" | "), r.signatoryName, fingerprint,
    ]),
  );
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="registre-attestations-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
