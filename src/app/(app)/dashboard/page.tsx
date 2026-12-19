import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, BarChart3, BellRing, CheckCircle2, Circle, GraduationCap, Plus, UserPlus, Users } from "lucide-react";
import { DeadlineBadge, ProgressBar, StatCard, TrackingBadge } from "@/components/course-ui";
import { Card, PageHeader } from "@/components/page-header";
import { DEFAULT_PRIMARY_COLOR, initials } from "@/lib/branding";
import { completionRate, courseStats, INACTIVE_AFTER_DAYS, setupSteps, toRemind } from "@/lib/dashboard";
import { deactivatedIds } from "@/lib/deactivated";
import { formatFamilyFirst } from "@/lib/learner-search";
import { can } from "@/lib/permissions";
import { TeamNotice } from "@/components/team-notice";
import { requireUser } from "@/lib/session";
import { loadTeamProgress } from "@/lib/team-data";
import { formatDateFr } from "@/lib/tracking";
import { loadTracking } from "@/lib/tracking-data";

const REMIND_SHOWN = 6;

// Accueil du personnel : où en est-on, et que faut-il faire maintenant ?
export default async function DashboardPage() {
  const user = await requireUser();
  if (!can(user.role, "learners:view")) redirect("/learner");

  const [tracking, team] = await Promise.all([loadTracking(), loadTeamProgress(user)]);
  const { courses } = tracking;
  // Un compte désactivé n'est plus à relancer ni à compter.
  const inactive = await deactivatedIds(tracking.learners.map((l) => l.id));
  const rows = tracking.rows.filter((r) => !inactive.has(r.learner.id));
  const learners = tracking.learners.filter((l) => !inactive.has(l.id));
  const reminders = toRemind(rows, new Date());
  const stats = courseStats(rows);
  const isAdmin = can(user.role, "organization:manage");
  const steps = setupSteps({
    branded: Boolean(user.organization.logoUrl) || user.organization.primaryColor.toLowerCase() !== DEFAULT_PRIMARY_COLOR,
    courses: courses.length,
    learners: learners.length,
    enrollments: rows.length,
  });
  const remaining = steps.filter((s) => !s.done).length;

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader title={`Bonjour ${user.fullName.split(" ")[0]}`} description="Voici où en sont vos formations." />
        <div className="mb-6 flex flex-wrap gap-2">
          <Link href="/courses/new" className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2.5 text-sm font-medium text-[var(--brand-contrast)] hover:opacity-90">
            <Plus className="h-4 w-4" aria-hidden /> Nouveau parcours
          </Link>
          {isAdmin && (
            <Link href="/users" className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-900 hover:bg-zinc-50">
              <UserPlus className="h-4 w-4" aria-hidden /> Inviter
            </Link>
          )}
        </div>
      </div>

      <TeamNotice members={team} />

      {isAdmin && remaining > 0 && (
        <Card className="mb-6">
          <h2 className="font-semibold text-zinc-900">Pour bien démarrer</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {steps.map((step) => (
              <li key={step.label}>
                <Link href={step.href} className="flex items-center gap-3 rounded-xl border border-zinc-200 p-3 text-sm hover:bg-zinc-50">
                  {step.done ? <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-label="Fait" /> : <Circle className="h-5 w-5 text-zinc-400" aria-label="À faire" />}
                  <span className={step.done ? "text-zinc-500 line-through" : "font-medium text-zinc-900"}>{step.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard tone="emerald" icon={<BarChart3 className="h-6 w-6" aria-hidden />} label="Taux de complétion" value={`${completionRate(rows)} %`} />
        <StatCard tone="brand" icon={<Users className="h-6 w-6" aria-hidden />} label="Apprenants" value={learners.length} />
        <StatCard tone="violet" icon={<GraduationCap className="h-6 w-6" aria-hidden />} label="Parcours publiés" value={courses.length} />
        <StatCard tone="amber" icon={<BellRing className="h-6 w-6" aria-hidden />} label="À relancer" value={reminders.length} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h2 className="font-semibold text-zinc-900">À relancer</h2>
          <p className="mt-1 text-sm text-zinc-600">En retard, pas commencé, ou aucune activité depuis {INACTIVE_AFTER_DAYS} jours.</p>
          <ul className="mt-4 divide-y divide-zinc-100">
            {reminders.slice(0, REMIND_SHOWN).map(({ learner, course, tracking, deadline }) => (
              <li key={`${learner.id}-${course.id}`} className="flex items-center gap-3 py-3">
                <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--brand)_14%,white)] text-xs font-semibold text-zinc-900">
                  {initials(learner.fullName)}
                </span>
                <span className="min-w-0 flex-1 text-sm">
                  <span className="block font-medium text-zinc-900">{formatFamilyFirst(learner.fullName, learner.lastName)}</span>
                  <span className="block truncate text-zinc-600">{course.title}</span>
                </span>
                <span className="text-right text-xs text-zinc-600">
                  <TrackingBadge status={tracking.status} /> <DeadlineBadge deadline={deadline} />
                  {tracking.lastActivityAt && <span className="mt-1 block">vu le {formatDateFr(tracking.lastActivityAt)}</span>}
                </span>
              </li>
            ))}
            {reminders.length === 0 && <li className="py-6 text-center text-sm text-zinc-600">Personne à relancer. Bravo !</li>}
          </ul>
          {reminders.length > REMIND_SHOWN && (
            <Link href="/learners" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-zinc-900 hover:underline">
              Voir tout le suivi ({reminders.length}) <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          )}
        </Card>

        <Card>
          <h2 className="font-semibold text-zinc-900">Parcours les plus suivis</h2>
          <ul className="mt-4 space-y-5">
            {stats.slice(0, 5).map((course) => (
              <li key={course.id}>
                <div className="mb-1.5 flex justify-between gap-3 text-sm">
                  <Link href={`/courses/${course.id}`} className="min-w-0 truncate font-medium text-zinc-900 hover:underline">
                    {course.title}
                  </Link>
                  <span className="shrink-0 text-zinc-600">
                    {course.completed}/{course.enrolled} terminé{course.completed > 1 ? "s" : ""}
                  </span>
                </div>
                <ProgressBar percent={course.rate} status={course.rate === 100 ? "completed" : "in_progress"} />
              </li>
            ))}
            {stats.length === 0 && <li className="py-6 text-center text-sm text-zinc-600">Aucune inscription pour le moment.</li>}
          </ul>
        </Card>
      </div>
    </>
  );
}
