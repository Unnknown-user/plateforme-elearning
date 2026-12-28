import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { Card, PageHeader } from "@/components/page-header";
import { recommendRate, summarizeByCourse } from "@/lib/evaluation";
import { loadEvaluationRows } from "@/lib/evaluations";
import { listCourses } from "@/lib/courses";
import { requireUser } from "@/lib/session";

// Récapitulatif des évaluations à chaud, parcours par parcours.
export default async function EvaluationsOverviewPage() {
  await requireUser("learners:view");
  const [rows, courses] = await Promise.all([loadEvaluationRows(), listCourses()]);
  const titles = new Map(courses.map((c) => [c.id, c.title]));
  const summary = summarizeByCourse(rows).sort((a, b) => b.responses - a.responses);

  return (
    <>
      <Link href="/learners" className="mb-4 inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-900">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Apprenants et suivi
      </Link>
      <PageHeader title="Évaluations à chaud" description="Avis des apprenants à la fin de chaque parcours (sans nom dans l'export)." />
      <div className="mb-6">
        <a href="/api/exports/evaluations" className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2.5 text-sm font-medium text-[var(--brand-contrast)] hover:opacity-90">
          <Download className="h-4 w-4" aria-hidden /> Exporter toutes les évaluations (CSV)
        </a>
      </div>
      {summary.length === 0 ? (
        <Card><p className="text-sm text-zinc-700">Aucune évaluation reçue pour l&apos;instant (ou migration 0024 pas encore appliquée).</p></Card>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-600">
              <tr><th className="p-3 font-medium">Parcours</th><th className="p-3 font-medium">Réponses</th><th className="p-3 font-medium">Note moyenne (sur 5)</th><th className="p-3 font-medium">Recommandent</th><th className="p-3 font-medium">Difficultés signalées</th><th className="p-3 font-medium"><span className="sr-only">Détail</span></th></tr>
            </thead>
            <tbody>
              {summary.map((s) => (
                <tr key={s.courseId} className="border-b border-zinc-100 last:border-0">
                  <td className="p-3 font-medium text-zinc-900">{titles.get(s.courseId) ?? "Parcours supprimé"}</td>
                  <td className="p-3 tabular-nums">{s.responses}</td>
                  <td className="p-3 tabular-nums">{s.average.toFixed(1).replace(".", ",")}</td>
                  <td className="p-3 tabular-nums">{recommendRate(s.recommendYes, s.responses)} %</td>
                  <td className="p-3 tabular-nums">{s.issues}</td>
                  <td className="p-3 text-right"><Link href={`/courses/${s.courseId}/evaluations`} className="font-medium text-[var(--brand)] underline">Détail</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
