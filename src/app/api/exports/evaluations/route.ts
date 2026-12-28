import { toCsv } from "@/lib/csv";
import { EVAL_QUESTIONS } from "@/lib/evaluation";
import { loadEvaluationRows } from "@/lib/evaluations";
import { listCourses } from "@/lib/courses";
import { can } from "@/lib/permissions";
import { getCurrentUser } from "@/lib/session";
import { formatDateFr } from "@/lib/tracking";

// Export CSV des évaluations à chaud : une ligne par réponse, SANS nom (promesse faite aux apprenants).
// Paramètre facultatif ?course=<id> pour un seul parcours.
export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Connexion requise." }, { status: 401 });
  if (!can(user.role, "reports:export")) return Response.json({ error: "Accès refusé." }, { status: 403 });

  const only = new URL(request.url).searchParams.get("course");
  const [rows, courses] = await Promise.all([loadEvaluationRows(), listCourses()]);
  const titles = new Map(courses.map((c) => [c.id, c.title]));
  const csv = toCsv(
    ["Parcours", "Date", ...EVAL_QUESTIONS, "Recommanderait la formation", "Ce qui a aidé", "À améliorer", "A signalé une difficulté"],
    rows
      .filter((r) => !only || r.courseId === only)
      .map((r) => [
        titles.get(r.courseId) ?? "Parcours supprimé", formatDateFr(r.createdAt), ...r.ratings,
        r.recommend ? "Oui" : "Non", r.helped, r.improve, r.hasIssue ? "Oui" : null,
      ]),
  );
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="evaluations-a-chaud-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
