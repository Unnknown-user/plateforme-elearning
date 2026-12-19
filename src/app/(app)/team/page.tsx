import { BarChart3, BellRing, CheckCircle2, Users } from "lucide-react";
import { DeadlineBadge, ProgressBar, StatCard, TrackingBadge } from "@/components/course-ui";
import { Card, PageHeader } from "@/components/page-header";
import { TeamNotice } from "@/components/team-notice";
import { initials } from "@/lib/branding";
import { toRemind } from "@/lib/dashboard";
import { formatFamilyFirst } from "@/lib/learner-search";
import { requireUser } from "@/lib/session";
import { describeJob } from "@/lib/team";
import { loadTeamProgress } from "@/lib/team-data";
import { formatDateFr } from "@/lib/tracking";
import { RemindForm } from "./remind-form";

/** Pourquoi on ne peut pas relancer ce parcours (rien si c'est possible). Même règle que l'action serveur. */
function blockedReason(c: { tracking: { status: string }; recentlyReminded: boolean }): string | undefined {
  if (c.tracking.status === "completed") return "Parcours terminé";
  if (c.recentlyReminded) return "Déjà relancé aujourd'hui";
  return undefined;
}

// Aperçu de l'avancement de l'équipe d'un manager. Volontairement limité à l'avancement :
// ni temps passé, ni notes détaillées aux quiz (RGPD : n'afficher que ce qui est utile au manager).
export default async function TeamPage() {
  const user = await requireUser();
  const team = await loadTeamProgress(user);

  const rows = team.flatMap((m) => m.courses.map((c) => ({ learner: { id: m.id }, course: { id: c.courseId, title: c.title }, tracking: c.tracking, deadline: c.deadline })));
  const completed = rows.filter((r) => r.tracking.status === "completed").length;
  const reminders = toRemind(rows, new Date());
  const average = rows.length ? Math.round(rows.reduce((sum, r) => sum + r.tracking.percent, 0) / rows.length) : 0;

  return (
    <>
      <PageHeader title="Mon équipe" description="Avancement des formations des personnes qui vous sont rattachées." />
      <TeamNotice members={team} withLink={false} />

      {team.length === 0 ? (
        <Card className="py-14 text-center text-zinc-600">Personne n&apos;est rattaché à votre équipe pour le moment.</Card>
      ) : (
        <>
          <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard tone="brand" icon={<Users className="h-6 w-6" aria-hidden />} label="Personnes" value={team.length} />
            <StatCard tone="amber" icon={<BarChart3 className="h-6 w-6" aria-hidden />} label="Avancement moyen" value={`${average} %`} />
            <StatCard tone="emerald" icon={<CheckCircle2 className="h-6 w-6" aria-hidden />} label="Parcours terminés" value={completed} />
            <StatCard tone="violet" icon={<BellRing className="h-6 w-6" aria-hidden />} label="À relancer" value={reminders.length} />
          </div>

          <ul className="space-y-4">
            {team.map((member) => {
              const percent = member.courses.length
                ? Math.round(member.courses.reduce((sum, c) => sum + c.tracking.percent, 0) / member.courses.length)
                : 0;
              return (
                <li key={member.id}>
                  <Card>
                    <div className="flex flex-wrap items-center gap-4">
                      <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--brand)] text-sm font-semibold text-[var(--brand-contrast)]">
                        {initials(member.fullName)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium text-zinc-900">{formatFamilyFirst(member.fullName, member.lastName)}</span>
                        {describeJob(member) && <span className="block text-sm text-zinc-600">{describeJob(member)}</span>}
                      </span>
                      {member.courses.length > 0 && (
                        <span className="w-40">
                          <ProgressBar percent={percent} status={percent === 100 ? "completed" : "in_progress"} />
                        </span>
                      )}
                      {member.courses.length > 0 && (
                        <RemindForm
                          userId={member.id}
                          label="Relancer"
                          disabledReason={
                            member.courses.some((c) => !blockedReason(c))
                              ? undefined
                              : member.courses.every((c) => c.tracking.status === "completed")
                                ? "Tous les parcours sont terminés"
                                : "Déjà relancé aujourd'hui"
                          }
                        />
                      )}
                    </div>
                    {member.courses.length === 0 ? (
                      <p className="mt-3 text-sm text-zinc-600">Aucun parcours attribué pour le moment.</p>
                    ) : (
                      <ul className="mt-4 divide-y divide-zinc-100 text-sm">
                        {member.courses.map((c) => (
                          <li key={c.courseId} className="flex flex-wrap items-center gap-3 py-2.5">
                            <span className="min-w-0 flex-1 truncate font-medium text-zinc-900">{c.title}</span>
                            <TrackingBadge status={c.tracking.status} />
                            <DeadlineBadge deadline={c.deadline} />
                            <span className="w-32">
                              <ProgressBar percent={c.tracking.percent} status={c.tracking.status} />
                            </span>
                            <span className="w-28 text-right text-xs text-zinc-600">
                              {c.tracking.lastActivityAt ? `vu le ${formatDateFr(c.tracking.lastActivityAt)}` : "pas encore commencé"}
                            </span>
                            <RemindForm userId={member.id} courseId={c.courseId} label="Relancer" compact disabledReason={blockedReason(c)} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </Card>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
