import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Download, MessageSquareWarning } from "lucide-react";
import { Card, PageHeader } from "@/components/page-header";
import { EVAL_QUESTIONS, recommendRate } from "@/lib/evaluation";
import { loadEvaluationResults } from "@/lib/evaluations";
import { getCourse } from "@/lib/courses";
import { requireUser } from "@/lib/session";
import { formatDateFr } from "@/lib/tracking";
import { handleIssue } from "./actions";

// Résultats de l'évaluation à chaud d'un parcours : moyennes, commentaires sans nom, difficultés signalées (avec nom).
export default async function EvaluationsPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser("learners:view");
  const { id } = await params;
  const course = await getCourse(id);
  if (!course) notFound();
  const results = await loadEvaluationResults(id);
  const open = results.issues.filter((i) => !i.handledAt).length;

  return (
    <>
      <Link href={`/courses/${id}`} className="mb-4 inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-900">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Retour au parcours
      </Link>
      <PageHeader title="Évaluations à chaud" description={course.title} />
      <a href={`/api/exports/evaluations?course=${id}`} className="mb-6 inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-50">
        <Download className="h-4 w-4" aria-hidden /> Exporter ce parcours (CSV, sans nom)
      </a>

      {!results.available ? (
        <Card><p className="text-sm text-zinc-700">Les évaluations ne sont pas encore activées sur cette plateforme (migration 0023).</p></Card>
      ) : results.responses === 0 ? (
        <Card><p className="text-sm text-zinc-700">Aucune évaluation reçue pour l&apos;instant. Elle est proposée aux apprenants quand ils terminent le parcours.</p></Card>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Card><p className="text-sm text-zinc-600">Évaluations reçues</p><p className="text-3xl font-semibold text-zinc-900">{results.responses}</p></Card>
            <Card><p className="text-sm text-zinc-600">Recommanderaient la formation</p><p className="text-3xl font-semibold text-zinc-900">{recommendRate(results.recommendYes, results.responses)} %</p></Card>
          </div>

          <Card>
            <h2 className="mb-4 text-lg font-semibold text-zinc-900">Moyennes par question (sur 5)</h2>
            <ul className="space-y-3">
              {EVAL_QUESTIONS.map((question, i) => {
                const avg = results.averages[i] ?? 0;
                return (
                  <li key={question}>
                    <div className="flex items-baseline justify-between gap-4 text-sm"><span className="text-zinc-800">{question}</span><span className="font-semibold tabular-nums text-zinc-900">{avg.toFixed(1).replace(".", ",")}</span></div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-zinc-100"><div className="h-full rounded-full bg-[var(--brand)]" style={{ width: `${(avg / 5) * 100}%` }} /></div>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card>
            <h2 className="mb-1 text-lg font-semibold text-zinc-900">Commentaires</h2>
            <p className="mb-4 text-sm text-zinc-600">Sans nom. Avec peu de réponses, une personne peut rester reconnaissable : à manier avec discrétion.</p>
            {results.comments.length === 0 ? <p className="text-sm text-zinc-600">Aucun commentaire.</p> : (
              <ul className="space-y-4">
                {results.comments.map((c, i) => (
                  <li key={i} className="rounded-lg border border-zinc-200 p-3 text-sm text-zinc-800">
                    <p className="mb-1 text-xs text-zinc-500">{formatDateFr(c.createdAt)}</p>
                    {c.helped && <p><span className="font-medium">Ce qui a aidé :</span> {c.helped}</p>}
                    {c.improve && <p><span className="font-medium">À améliorer :</span> {c.improve}</p>}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}

      {results.available && results.issues.length > 0 && (
        <Card className="mt-6">
          <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold text-zinc-900"><MessageSquareWarning className="h-5 w-5 text-amber-600" aria-hidden /> Difficultés et réclamations ({open} à traiter)</h2>
          <p className="mb-4 text-sm text-zinc-600">Ces messages sont affichés avec le nom de la personne pour pouvoir lui répondre.</p>
          <ul className="space-y-3">
            {results.issues.map((issue) => (
              <li key={issue.id} className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-zinc-200 p-3 text-sm">
                <div className="min-w-0 flex-1"><p className="text-xs text-zinc-500">{issue.learnerName} · {formatDateFr(issue.createdAt)}</p><p className="mt-1 whitespace-pre-line text-zinc-800">{issue.issue}</p></div>
                {issue.handledAt ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700"><Check className="h-4 w-4" aria-hidden /> Traitée le {formatDateFr(issue.handledAt)}</span>
                ) : (
                  <form action={handleIssue}><input type="hidden" name="courseId" value={id} /><input type="hidden" name="issueId" value={issue.id} /><button className="rounded-lg border border-zinc-300 px-3 py-1.5 font-medium text-zinc-900 hover:bg-zinc-50">Marquer comme traitée</button></form>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
