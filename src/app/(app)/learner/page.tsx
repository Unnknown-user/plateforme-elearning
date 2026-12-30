import Link from "next/link";
import { ArrowRight, Bell } from "lucide-react";
import { CourseCard, ProgressBar } from "@/components/course-ui";
import { Card, PageHeader } from "@/components/page-header";
import { listCourses, loadCoverUrls } from "@/lib/courses";
import { learnerNotices, nextCourse } from "@/lib/dashboard";
import { TeamNotice } from "@/components/team-notice";
import { loadConvocations } from "@/lib/convocations";
import { WelcomeBanner } from "@/components/welcome-banner";
import { getWhiteLabel } from "@/lib/white-label";
import { requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { activeReminders } from "@/lib/team";
import { loadTeamProgress } from "@/lib/team-data";
import { deadlineLabel } from "@/lib/deadlines";
import { loadTracking } from "@/lib/tracking-data";

export default async function LearnerPage() {
  const user = await requireUser("course:take");
  // La base ne renvoie que les parcours publiés de l'organisme de l'apprenant, et ses propres traces.
  const [courses, tracking, team] = await Promise.all([listCourses(), loadTracking({ learnerId: user.id }), loadTeamProgress(user)]);
  const covers = await loadCoverUrls(courses.map((c) => c.id));
  const welcome = await getWhiteLabel(user.organization.id);
  const unread = (await loadConvocations({ learnerId: user.id })).items.filter((c) => !c.acknowledgedAt && courses.some((course) => course.id === c.courseId));
  const progressByCourse = new Map(tracking.rows.map((r) => [r.course.id, r.tracking]));
  const firstName = user.fullName.split(" ")[0];
  const resume = nextCourse(tracking.rows);
  const { newCourses, documents } = learnerNotices(tracking.rows);

  // Échéances proches ou dépassées (rappel automatique).
  const dueSoon = tracking.rows.filter((r) => r.deadline && r.deadline.state !== "ok");
  const noticeCount = newCourses.length + documents.length + dueSoon.length;

  // Relances d'un manager : la base ne renvoie que celles de l'apprenant connecté.
  const supabase = await createClient();
  const { data: reminderRows } = await supabase
    .from("reminders")
    .select("course_id, sender_name, created_at")
    .order("created_at", { ascending: false })
    .limit(50)
    .returns<{ course_id: string; sender_name: string; created_at: string }[]>();
  const openCourses = new Map(tracking.rows.filter((r) => r.tracking.status !== "completed").map((r) => [r.course.id, r.course.title]));
  const reminders = activeReminders(
    (reminderRows ?? []).map((r) => ({ courseId: r.course_id, senderName: r.sender_name, createdAt: r.created_at })),
    new Set(openCourses.keys()),
    new Date(),
  );

  return (
    <>
      <PageHeader title={`Bonjour ${firstName} 👋`} description="Retrouvez ici les formations de votre organisme." />
      <WelcomeBanner welcome={welcome} />
      {unread.length > 0 && (
        <div role="status" className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">{unread.length > 1 ? `${unread.length} convocations à lire` : "1 convocation à lire"}</p>
          <ul className="mt-1 list-disc pl-5">
            {unread.map((c) => (
              <li key={c.id}><Link href={`/learner/${c.courseId}`} className="font-medium underline">{c.record.courseTitle}</Link></li>
            ))}
          </ul>
        </div>
      )}
      <TeamNotice members={team} />
      {noticeCount + reminders.length > 0 && (
        <Card className="mb-8">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-zinc-900">
            <Bell className="h-5 w-5 text-[var(--brand)]" aria-hidden /> Notifications ({noticeCount + reminders.length})
          </h2>
          <ul className="mt-3 divide-y divide-zinc-100 text-sm text-zinc-900">
            {dueSoon.map((r) => (
              <li key={`due-${r.course.id}`} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className={r.deadline!.state === "overdue" ? "text-red-800" : undefined}>
                  <strong>{r.course.title}</strong> : {deadlineLabel(r.deadline)}
                </span>
                <Link href={`/learner/${r.course.id}`} className="font-medium text-[var(--brand)] underline">
                  {r.tracking.status === "not_started" ? "Commencer" : "Reprendre"}
                </Link>
              </li>
            ))}
            {reminders.map((r) => (
              <li key={`reminder-${r.courseId}`} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span>
                  <strong>{r.senderName}</strong> vous invite à reprendre la formation : <strong>{openCourses.get(r.courseId)}</strong>
                </span>
                <Link href={`/learner/${r.courseId}`} className="font-medium text-[var(--brand)] underline">
                  Reprendre
                </Link>
              </li>
            ))}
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
                coverUrl={covers[course.id]}
                progress={t ? { percent: t.percent, status: t.status } : undefined}
              />
            );
          })}
        </div>
      )}
    </>
  );
}
