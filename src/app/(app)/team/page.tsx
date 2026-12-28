import { BellRing, Users } from "lucide-react";
import { StatCard } from "@/components/course-ui";
import { Card, PageHeader } from "@/components/page-header";
import { ProgressDonuts } from "@/components/progress-donuts";
import { TeamNotice } from "@/components/team-notice";
import { courseBreakdown, toRemind } from "@/lib/dashboard";
import { requireUser } from "@/lib/session";
import { describeJob } from "@/lib/team";
import { loadTeamProgress } from "@/lib/team-data";
import { formatDateFr } from "@/lib/tracking";
import { TeamList } from "./team-list";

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
  const reminders = toRemind(rows, new Date());
  return (
    <>
      <PageHeader title="Mon équipe" description="Avancement des formations des personnes qui vous sont rattachées." />
      <TeamNotice members={team} withLink={false} />

      {team.length === 0 ? (
        <Card className="py-14 text-center text-zinc-600">Personne n&apos;est rattaché à votre équipe pour le moment.</Card>
      ) : (
        <>
          <div className="mb-4 grid max-w-2xl gap-4 sm:grid-cols-2">
            <StatCard tone="brand" icon={<Users className="h-6 w-6" aria-hidden />} label="Personnes dans l'équipe" value={team.length} />
            <StatCard tone="violet" icon={<BellRing className="h-6 w-6" aria-hidden />} label="À relancer" value={reminders.length} />
          </div>

          <ProgressDonuts rows={rows} subject="dans l'équipe" courses={courseBreakdown(rows)} />

          <TeamList
            members={team.map((member) => ({
              id: member.id,
              fullName: member.fullName,
              lastName: member.lastName,
              job: describeJob(member),
              percent: member.courses.length
                ? Math.round(member.courses.reduce((sum, c) => sum + c.tracking.percent, 0) / member.courses.length)
                : 0,
              remindBlockedReason: member.courses.some((c) => !blockedReason(c))
                ? undefined
                : member.courses.every((c) => c.tracking.status === "completed")
                  ? "Tous les parcours sont terminés"
                  : "Déjà relancé aujourd'hui",
              courses: member.courses.map((c) => ({
                courseId: c.courseId,
                title: c.title,
                status: c.tracking.status,
                percent: c.tracking.percent,
                activity: c.tracking.lastActivityAt ? `Vu le ${formatDateFr(c.tracking.lastActivityAt)}` : "Pas encore commencé",
                deadline: c.deadline,
                blockedReason: blockedReason(c),
              })),
            }))}
          />
        </>
      )}
    </>
  );
}
