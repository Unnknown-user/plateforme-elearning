import { Award, BarChart3, CheckCircle2, ClipboardList, Download, Users, MessageSquareText, Mail } from "lucide-react";
import { StatCard } from "@/components/course-ui";
import { Card, PageHeader } from "@/components/page-header";
import { groupByLearner } from "@/lib/dashboard";
import { deactivatedIds } from "@/lib/deactivated";
import { formatFamilyFirst } from "@/lib/learner-search";
import { formatDateFr, formatSeconds } from "@/lib/tracking";
import { loadTracking } from "@/lib/tracking-data";
import { can } from "@/lib/permissions";
import { requireUser } from "@/lib/session";
import { TrackingTable, type PersonTracking } from "./tracking-table";

export default async function LearnersPage() {
  const user = await requireUser("learners:view");
  // La base ne renvoie que les apprenants et les traces de l'organisme de la personne connectée.
  const { rows, learners, courses } = await loadTracking();

  // Les compteurs ne portent que sur les comptes actifs ; les preuves des autres restent consultables
  // dans le tableau (case à cocher) et dans les exports.
  const inactive = await deactivatedIds(learners.map((l) => l.id));
  const activeRows = rows.filter((r) => !inactive.has(r.learner.id));
  const completed = activeRows.filter((r) => r.tracking.status === "completed").length;
  const inProgress = activeRows.filter((r) => r.tracking.status === "in_progress").length;
  const totalSeconds = activeRows.reduce((sum, r) => sum + r.tracking.timeSeconds, 0);

  // Textes préparés côté serveur : le tableau n'a plus qu'à les afficher, filtrer et déplier.
  // On part de la liste des apprenants : une personne sans parcours doit rester visible.
  const groups = new Map(groupByLearner(rows).map((group) => [group.learnerId, group]));
  const people: PersonTracking[] = learners.map((learner) => {
    const group = groups.get(learner.id);
    return {
      id: learner.id,
      deactivated: inactive.has(learner.id),
      fullName: learner.fullName,
      lastName: learner.lastName,
      displayName: formatFamilyFirst(learner.fullName, learner.lastName),
      completed: group?.completed ?? 0,
      inProgress: group?.inProgress ?? 0,
      notStarted: group?.notStarted ?? 0,
      percent: group?.percent ?? 0,
      time: formatSeconds(group?.timeSeconds ?? 0),
      lastActivity: formatDateFr(group?.lastActivityAt ?? null),
      courses: (group?.rows ?? []).map(({ course, tracking: t, deadline }) => ({
        deadline,
        id: course.id,
        title: course.title,
        status: t.status,
        percent: t.percent,
        time: formatSeconds(t.timeSeconds),
        quiz: t.totalQuizzes === 0 ? "—" : `${t.passedQuizzes}/${t.totalQuizzes} réussi${t.passedQuizzes > 1 ? "s" : ""}${t.averageBestScore !== null ? ` · ${t.averageBestScore} %` : ""}`,
        lastActivity: formatDateFr(t.lastActivityAt),
        attestationHref: t.status === "completed" ? `/api/attestation/${course.id}?learner=${learner.id}` : null,
      })),
    };
  });

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader title="Apprenants et suivi" description="Progression, temps passé et résultats : les traces de votre organisme." />
        <div className="mb-6 flex flex-wrap gap-2">
          <a
            href="/api/exports/progress"
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2.5 text-sm font-medium text-[var(--brand-contrast)] hover:opacity-90"
          >
            <Download className="h-4 w-4" aria-hidden /> Export du suivi (CSV)
          </a>
          <a
            href="/api/exports/quiz-results"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
          >
            <ClipboardList className="h-4 w-4" aria-hidden /> Résultats aux quiz (CSV)
          </a>
          <a
            href="/learners/evaluations"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
          >
            <MessageSquareText className="h-4 w-4" aria-hidden /> Évaluations à chaud
          </a>
          <a
            href="/learners/convocations"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
          >
            <Mail className="h-4 w-4" aria-hidden /> Convocations
          </a>
          {can(user.role, "organization:manage") && (
            <a
              href="/learners/attestations"
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
            >
              <Award className="h-4 w-4" aria-hidden /> Registre des attestations
            </a>
          )}
        </div>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard tone="brand" icon={<Users className="h-6 w-6" aria-hidden />} label="Apprenants" value={learners.length - inactive.size} />
        <StatCard tone="emerald" icon={<CheckCircle2 className="h-6 w-6" aria-hidden />} label="Parcours terminés" value={completed} />
        <StatCard tone="amber" icon={<BarChart3 className="h-6 w-6" aria-hidden />} label="Parcours en cours" value={inProgress} />
        <StatCard tone="violet" icon={<Award className="h-6 w-6" aria-hidden />} label="Temps total passé" value={formatSeconds(totalSeconds)} />
      </div>

      {people.length === 0 ? (
        <Card className="py-14 text-center text-zinc-600">Aucun apprenant pour le moment.</Card>
      ) : (
        <TrackingTable people={people} courses={courses.map(({ id, title }) => ({ id, title }))} />
      )}
      <p className="mt-4 text-sm text-zinc-600">
        Le temps passé mesure la présence active à l&apos;écran : c&apos;est une indication, pas une preuve d&apos;assiduité.
      </p>
    </>
  );
}
