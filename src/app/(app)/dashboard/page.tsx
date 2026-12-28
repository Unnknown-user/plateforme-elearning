import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, BarChart3, BellRing, CheckCircle2, Circle, GraduationCap, Plus, UserPlus, Users } from "lucide-react";
import { DeadlineBadge, TrackingBadge } from "@/components/course-ui";
import { StatPanels, type StatPanel } from "./stat-panels";
import { Card, PageHeader } from "@/components/page-header";
import { ProgressDonuts } from "@/components/progress-donuts";
import { DEFAULT_PRIMARY_COLOR, initials } from "@/lib/branding";
import { completionRate, courseBreakdown, INACTIVE_AFTER_DAYS, setupSteps, toRemind } from "@/lib/dashboard";
import { deactivatedIds } from "@/lib/deactivated";
import { formatFamilyFirst } from "@/lib/learner-search";
import { can } from "@/lib/permissions";
import { TeamNotice } from "@/components/team-notice";
import { WelcomeBanner } from "@/components/welcome-banner";
import { getWhiteLabel } from "@/lib/white-label";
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
  const welcome = await getWhiteLabel(user.organization.id);
  const reminders = toRemind(rows, new Date());
  const isAdmin = can(user.role, "organization:manage");
  const steps = setupSteps({
    branded: Boolean(user.organization.logoUrl) || user.organization.primaryColor.toLowerCase() !== DEFAULT_PRIMARY_COLOR,
    courses: courses.length,
    learners: learners.length,
    enrollments: rows.length,
  });
  const remaining = steps.filter((s) => !s.done).length;

  const breakdown = courseBreakdown(rows);
  const completedByCourse = breakdown
    .filter((c) => c.completed > 0)
    .map((c) => ({ ...c, people: rows.filter((r) => r.course.id === c.id && r.tracking.status === "completed").map((r) => r.learner) }));
  const detailTitle = "font-semibold text-zinc-900";

  const items: StatPanel[] = [
    {
      id: "completion",
      tone: "emerald",
      icon: <BarChart3 className="h-6 w-6" aria-hidden />,
      label: "Taux de complétion",
      value: `${completionRate(rows)} %`,
      panel: (
        <Card>
          <h2 className={detailTitle}>Parcours terminés</h2>
          <p className="mt-1 text-sm text-zinc-600">{rows.filter((r) => r.tracking.status === "completed").length} sur {rows.length} parcours attribués, par formation.</p>
          {completedByCourse.length === 0 ? (
            <p className="py-6 text-center text-sm text-zinc-600">Aucun parcours terminé pour le moment.</p>
          ) : (
            <ul className="mt-4 divide-y divide-zinc-100">
              {completedByCourse.map((course) => (
                <li key={course.id} className="py-3 text-sm">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <Link href={`/courses/${course.id}`} className="font-medium text-zinc-900 hover:underline">
                      {course.title}
                    </Link>
                    <span className="text-zinc-600">
                      {course.completed}/{course.total} terminé{course.completed > 1 ? "s" : ""}
                    </span>
                  </div>
                  <p className="mt-1 text-zinc-700">
                    {course.people.map((p) => formatFamilyFirst(p.fullName, p.lastName)).join(" · ")}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      ),
    },
    {
      id: "learners",
      tone: "brand",
      icon: <Users className="h-6 w-6" aria-hidden />,
      label: "Apprenants",
      value: learners.length,
      panel: (
        <Card>
          <h2 className={detailTitle}>Apprenants</h2>
          <ul className="mt-4 divide-y divide-zinc-100">
            {learners.map((learner) => {
              const mine = rows.filter((r) => r.learner.id === learner.id);
              const done = mine.filter((r) => r.tracking.status === "completed").length;
              return (
                <li key={learner.id} className="flex items-center gap-3 py-2.5 text-sm">
                  <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--brand)_14%,white)] text-xs font-semibold text-zinc-900">
                    {initials(learner.fullName)}
                  </span>
                  <span className="min-w-0 flex-1 font-medium text-zinc-900">{formatFamilyFirst(learner.fullName, learner.lastName)}</span>
                  <span className="text-zinc-600">{mine.length === 0 ? "Aucun parcours" : `${done}/${mine.length} terminé${done > 1 ? "s" : ""}`}</span>
                </li>
              );
            })}
            {learners.length === 0 && <li className="py-6 text-center text-sm text-zinc-600">Aucun apprenant pour le moment.</li>}
          </ul>
          <Link href="/learners" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-zinc-900 hover:underline">
            Voir le suivi détaillé <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </Card>
      ),
    },
    {
      id: "courses",
      tone: "violet",
      icon: <GraduationCap className="h-6 w-6" aria-hidden />,
      label: "Parcours publiés",
      value: courses.length,
      panel: (
        <Card>
          <h2 className={detailTitle}>Parcours publiés</h2>
          <ul className="mt-4 divide-y divide-zinc-100">
            {courses.map((course) => {
              const stat = breakdown.find((b) => b.id === course.id);
              return (
                <li key={course.id} className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 text-sm">
                  <Link href={`/courses/${course.id}`} className="font-medium text-zinc-900 hover:underline">
                    {course.title}
                  </Link>
                  <span className="text-zinc-600">
                    {stat ? `${stat.total} inscrit${stat.total > 1 ? "s" : ""} · ${stat.completed} terminé${stat.completed > 1 ? "s" : ""}` : "Aucun inscrit"}
                  </span>
                </li>
              );
            })}
            {courses.length === 0 && <li className="py-6 text-center text-sm text-zinc-600">Aucun parcours publié.</li>}
          </ul>
        </Card>
      ),
    },
    {
      id: "remind",
      tone: "amber",
      icon: <BellRing className="h-6 w-6" aria-hidden />,
      label: "À relancer",
      value: reminders.length,
      panel: (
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
                <span className="block text-zinc-600">{course.title}</span>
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
      ),
    },
  ];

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

      <WelcomeBanner welcome={welcome} />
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

      <StatPanels items={items} />

      <ProgressDonuts rows={rows} subject="dans l'organisme" courses={courseBreakdown(rows)} courseHref={(id) => `/courses/${id}`} />

    </>
  );
}
