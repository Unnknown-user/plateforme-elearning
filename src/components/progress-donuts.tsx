import Link from "next/link";
import { DONUT_COLORS, DonutChart, DonutLegend, type DonutSegment } from "@/components/donut-chart";
import { Card } from "@/components/page-header";
import type { CourseBreakdown } from "@/lib/dashboard";
import type { Deadline } from "@/lib/deadlines";
import type { TrackingStatus } from "@/lib/tracking";

type Item = { tracking: { status: TrackingStatus; percent: number }; deadline?: Deadline };

const describe = (segments: DonutSegment[]) => segments.map((s) => `${s.value} ${s.label.toLowerCase()}`).join(", ");

/** Cartes en anneaux communes à « Mon équipe » et à l'accueil du personnel. */
export function ProgressDonuts({ rows, subject, courses, courseHref }: { rows: readonly Item[]; subject: string; courses: CourseBreakdown[]; courseHref?: (id: string) => string }) {
  const count = (test: (r: Item) => boolean) => rows.filter(test).length;
  const average = rows.length ? Math.round(rows.reduce((sum, r) => sum + r.tracking.percent, 0) / rows.length) : 0;
  const progress: DonutSegment[] = [
    { label: "Terminés", value: count((r) => r.tracking.status === "completed"), color: DONUT_COLORS.completed },
    { label: "En cours", value: count((r) => r.tracking.status === "in_progress"), color: DONUT_COLORS.inProgress },
    { label: "Non commencés", value: count((r) => r.tracking.status === "not_started"), color: DONUT_COLORS.notStarted },
  ];
  // Une échéance n'existe que pour un parcours avec délai et pas encore terminé.
  const overdue = count((r) => r.deadline?.state === "overdue");
  const deadlines: DonutSegment[] = [
    { label: "En retard", value: overdue, color: DONUT_COLORS.overdue },
    { label: "Moins de 7 jours", value: count((r) => r.deadline?.state === "soon"), color: DONUT_COLORS.soon },
    { label: "Dans les temps", value: count((r) => r.deadline?.state === "ok"), color: DONUT_COLORS.onTime },
  ];
  const deadlineTotal = deadlines.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="mb-8 grid gap-4 lg:grid-cols-3">
      <Card>
        <h2 className="font-semibold text-zinc-900">Avancement</h2>
        <p className="mt-1 text-sm text-zinc-600">{rows.length} parcours attribués {subject}.</p>
        <div className="mt-4 flex flex-wrap items-center gap-6">
          <DonutChart
            segments={progress}
            label={`Avancement : ${describe(progress)}`}
            center={
              <>
                <span className="text-3xl font-semibold leading-none text-zinc-900">{average} %</span>
                <span className="mt-1 text-xs text-zinc-600">en moyenne</span>
              </>
            }
          />
          <div className="min-w-40 flex-1">
            <DonutLegend segments={progress} />
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="font-semibold text-zinc-900">Échéances</h2>
        <p className="mt-1 text-sm text-zinc-600">Parcours avec un délai, pas encore terminés.</p>
        {deadlineTotal === 0 ? (
          <p className="py-10 text-center text-sm text-zinc-600">Aucune échéance en cours.</p>
        ) : (
          <div className="mt-4 flex flex-wrap items-center gap-6">
            <DonutChart
              segments={deadlines}
              label={`Échéances : ${describe(deadlines)}`}
              center={
                <>
                  <span className={`text-3xl font-semibold leading-none ${overdue > 0 ? "text-red-700" : "text-zinc-900"}`}>{overdue}</span>
                  <span className="mt-1 text-xs text-zinc-600">en retard</span>
                </>
              }
            />
            <div className="min-w-40 flex-1">
              <DonutLegend segments={deadlines} />
            </div>
          </div>
        )}
      </Card>

      <Card>
        <h2 className="font-semibold text-zinc-900">Par formation</h2>
        <p className="mt-1 text-sm text-zinc-600">Part des personnes qui ont terminé.</p>
        {courses.length === 0 ? (
          <p className="py-10 text-center text-sm text-zinc-600">Aucune inscription pour le moment.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {courses.slice(0, 5).map((course) => {
              const title = <span className="block font-medium leading-snug text-zinc-900">{course.title}</span>;
              return (
                <li key={course.id} className="flex items-center gap-3">
                  <DonutChart
                    size={52}
                    thickness={6}
                    segments={[
                      { label: "Terminés", value: course.completed, color: DONUT_COLORS.completed },
                      { label: "En cours", value: course.inProgress, color: DONUT_COLORS.inProgress },
                      { label: "Non commencés", value: course.notStarted, color: DONUT_COLORS.notStarted },
                    ]}
                    label={`${course.title} : ${course.completed} sur ${course.total} terminés`}
                    center={<span className="text-xs font-semibold text-zinc-900">{Math.round((course.completed / course.total) * 100)}%</span>}
                  />
                  <span className="min-w-0 flex-1 text-sm">
                    {courseHref ? (
                      <Link href={courseHref(course.id)} className="hover:underline">
                        {title}
                      </Link>
                    ) : (
                      title
                    )}
                    <span className="block text-zinc-600">
                      {course.completed}/{course.total} terminé{course.completed > 1 ? "s" : ""}
                      {course.overdue > 0 && <span className="font-medium text-red-700"> · {course.overdue} en retard</span>}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
