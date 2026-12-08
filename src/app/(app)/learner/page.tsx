import Link from "next/link";
import { ArrowRight, Bell } from "lucide-react";
import { CourseCard, ProgressBar } from "@/components/course-ui";
import { Card, PageHeader } from "@/components/page-header";
import { listCourses } from "@/lib/courses";
import { learnerNotices, nextCourse } from "@/lib/dashboard";
import { requireUser } from "@/lib/session";
import { loadTracking } from "@/lib/tracking-data";

export default async function LearnerPage() {
  const user = await requireUser("course:take");
  // La base ne renvoie que les parcours publiés de l'organisme de l'apprenant, et ses propres traces.
  const [courses, tracking] = await Promise.all([listCourses(), loadTracking({ learnerId: user.id })]);
  const progressByCourse = new Map(tracking.rows.map((r) => [r.course.id, r.tracking]));
  const firstName = user.fullName.split(" ")[0];
  const resume = nextCourse(tracking.rows);
  const { newCourses, documents } = learnerNotices(tracking.rows);

  return (
    <>
      <PageHeader title={`Bonjour ${firstName} 👋`} description="Retrouvez ici les formations de votre organisme." />
      {newCourses.length + documents.length > 0 && (
        <Card className="mb-8">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-zinc-900">
            <Bell className="h-5 w-5 text-[var(--brand)]" aria-hidden /> Notifications ({newCourses.length + documents.length})
          </h2>
          <ul className="mt-3 divide-y divide-zinc-100 text-sm text-zinc-900">
            {newCourses.map((r) => (
              <li key={r.course.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span>
                  Nouveau parcours attribué : <strong>{r.course.title}</strong>
                </span>
                <Link href={`/learner/${r.course.id}`} className="font-medium text-[var(--brand)] underline">
                  Commencer
                </Link>
              </li>
            ))}
            {documents.map((r) => (
              <li key={r.course.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span>
                  Votre attestation de fin de formation est disponible : <strong>{r.course.title}</strong>
                </span>
                <a href={`/api/attestation/${r.course.id}`} className="font-medium text-[var(--brand)] underline">
                  Télécharger (PDF)
                </a>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {resume && (
        <Link
          href={`/learner/${resume.course.id}`}
          className="mb-8 block rounded-2xl p-6 text-white shadow-md transition hover:shadow-lg sm:p-8"
          style={{ background: "linear-gradient(135deg, color-mix(in srgb, var(--brand) 85%, black), color-mix(in srgb, var(--brand) 55%, #312e81))" }}
        >
          <p className="text-sm font-medium text-white/80">{resume.tracking.status === "in_progress" ? "Reprendre ma formation" : "À commencer"}</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight">{resume.course.title}</p>
          <div className="mt-4 max-w-md rounded-lg bg-white p-3">
            <ProgressBar percent={resume.tracking.percent} status={resume.tracking.status} />
          </div>
          <span className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-900">
            {resume.tracking.status === "in_progress" ? "Continuer" : "Commencer"} <ArrowRight className="h-4 w-4" aria-hidden />
          </span>
        </Link>
      )}
      {courses.length === 0 ? (
        <Card className="py-14 text-center text-zinc-600">Aucune formation ne vous est attribuée pour le moment. Votre organisme vous inscrira à vos parcours.</Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {courses.map((course, i) => {
            const t = progressByCourse.get(course.id);
            return (
              <CourseCard
                key={course.id}
                course={course}
                href={`/learner/${course.id}`}
                index={i}
                showStatus={false}
                progress={t ? { percent: t.percent, status: t.status } : undefined}
              />
            );
          })}
        </div>
      )}
    </>
  );
}
