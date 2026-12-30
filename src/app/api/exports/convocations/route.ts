import { convocationName } from "@/lib/convocation";
import { loadConvocations } from "@/lib/convocations";
import { toCsv } from "@/lib/csv";
import { splitFamilyFirst } from "@/lib/learner-search";
import { can } from "@/lib/permissions";
import { getCurrentUser } from "@/lib/session";
import { formatDateFr } from "@/lib/tracking";

// Export CSV des convocations et de leurs accusés de réception (personnel).
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Connexion requise." }, { status: 401 });
  if (!can(user.role, "reports:export")) return Response.json({ error: "Accès refusé." }, { status: 403 });

  const { items } = await loadConvocations();
  const csv = toCsv(
    ["Nom", "Prénom", "Parcours", "Convoqué le", "Réception confirmée le"],
    items.map((c) => {
      const { family, given } = splitFamilyFirst(convocationName(c.record));
      return [family, given, c.record.courseTitle, formatDateFr(c.convokedAt), c.acknowledgedAt ? formatDateFr(c.acknowledgedAt) : null];
    }),
  );
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="convocations-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
