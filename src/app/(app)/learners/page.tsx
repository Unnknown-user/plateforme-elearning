import { Card } from "@/components/page-header";
import { groupByLearner } from "@/lib/dashboard";
import { deactivatedIds } from "@/lib/deactivated";
import { formatFamilyFirst } from "@/lib/learner-search";
import { formatDateFr, formatSeconds } from "@/lib/tracking";
import { loadTracking } from "@/lib/tracking-data";
import { requireUser } from "@/lib/session";
import { ExportMenu } from "./export-menu";
import { TrackingTable, type PersonTracking } from "./tracking-table";

export default async function LearnersPage() {
  await requireUser("learners:view");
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
      {/* Chiffres compacts : la liste des personnes reste visible sans faire défiler. */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <dl className="flex flex-wrap gap-3">
          {[
            { label: "Apprenants", value: learners.length - inactive.size, color: "border-l-[var(--brand)]" },
            { label: "Parcours terminés", value: completed, color: "border-l-emerald-600" },
            { label: "Parcours en cours", value: inProgress, color: "border-l-amber-500" },
            { label: "Temps total passé", value: formatSeconds(totalSeconds), color: "border-l-violet-600" },
          ].map((stat) => (
            <div key={stat.label} className={`flex flex-col-reverse rounded-xl border border-l-4 border-zinc-200 bg-white px-4 py-2 ${stat.color}`}>
              <dt className="text-xs text-zinc-600">{stat.label}</dt>
              <dd className="text-xl font-semibold text-zinc-900">{stat.value}</dd>
            </div>
          ))}
        </dl>
        <ExportMenu />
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
