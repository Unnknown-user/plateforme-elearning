import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Award, Check, Clock, Download, Target } from "lucide-react";
import { ContentView, ProgressBar, TrackingBadge, DeadlineBadge } from "@/components/course-ui";
import { Card } from "@/components/page-header";
import { QuizCard } from "@/components/quiz-card";
import { TimeTracker } from "@/components/time-tracker";
import { ConvocationCard } from "@/components/convocation-card";
import { formatDuration } from "@/lib/content";
import { loadConvocations } from "@/lib/convocations";
import { getCourse, loadCoverUrls, signedPdfUrls } from "@/lib/courses";
import { can } from "@/lib/permissions";
import { myEvaluationState } from "@/lib/evaluations";
import { getMyAttempts, getMyLastRestart, getQuizzesByModule } from "@/lib/quizzes";
import { requireUser } from "@/lib/session";
import { formatSeconds } from "@/lib/tracking";
import { getMyCompletedContentIds, loadTracking } from "@/lib/tracking-data";
import { toggleContent } from "../actions";
import { EvaluationForm } from "./evaluation-form";

// Lecture d'un parcours. Accessible aux apprenants (parcours publiés) et, en aperçu, aux formateurs.
export default async function LearnerCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const course = await getCourse(id);
  if (!course) notFound();

  const isLearner = can(user.role, "course:take");
  const pdfUrls = await signedPdfUrls(course);
  const coverUrl = (await loadCoverUrls([course.id]))[course.id];
  const quizzes = await getQuizzesByModule(course.modules.map((m) => m.id));
  const attempts = await getMyAttempts(user.id, Object.values(quizzes).map((q) => q.id));
  const objectives = course.objectives.split("\n").filter((line) => line.trim());
  const backHref = isLearner ? "/learner" : `/courses/${course.id}`;

  // Suivi personnel : uniquement pour un apprenant (le formateur est en simple aperçu).
  const row = isLearner ? (await loadTracking({ learnerId: user.id, courseId: course.id })).rows[0] : undefined;
  const tracking = row?.tracking;
  const done = isLearner
    ? await getMyCompletedContentIds(user.id, course.modules.flatMap((m) => m.contents.map((c) => c.id)))
    : new Set<string>();
  // Les quiz ne s'ouvrent qu'une fois tous les contenus terminés (la base le vérifie aussi).
  const locked = isLearner && course.modules.some((m) => m.contents.some((c) => !done.has(c.id)));
  const evaluation = isLearner && tracking?.status === "completed" ? await myEvaluationState(course.id, user.id) : "unavailable";
  const convocation = isLearner ? (await loadConvocations({ learnerId: user.id, courseId: course.id })).items[0] : undefined;
  const restartedAt = isLearner ? await getMyLastRestart(user.id, course.id) : null;

  return (
    <>
      {isLearner && course.status === "published" && <TimeTracker courseId={course.id} />}

      <Link href={backHref} className="mb-4 inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-900">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Retour
      </Link>

      <div
        className="relative mb-6 overflow-hidden rounded-2xl p-8 text-white"
        style={{ background: "linear-gradient(135deg, var(--brand), color-mix(in srgb, var(--brand) 45%, #4f46e5))" }}
      >
        {coverUrl && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={coverUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/10" />
          </>
        )}
        <div className="relative">
        <h1 className="text-3xl font-semibold tracking-tight [text-shadow:0_1px_2px_rgb(0_0_0/0.35)]">{course.title}</h1>
        <p className="mt-3 flex items-center gap-2 text-sm [text-shadow:0_1px_2px_rgb(0_0_0/0.35)]">
          <Clock className="h-4 w-4" aria-hidden /> {formatDuration(course.duration_minutes)} · {course.modules.length} module
          {course.modules.length > 1 ? "s" : ""}
        </p>
        </div>
      </div>

      {convocation && <ConvocationCard convocation={convocation} />}

      {tracking && (
        <Card className="mb-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <TrackingBadge status={tracking.status} />
              <DeadlineBadge deadline={row?.deadline ?? null} />
              <span className="text-sm text-zinc-600">
                {tracking.doneContents}/{tracking.totalContents} contenus terminés
                {tracking.totalQuizzes > 0 ? ` · ${tracking.passedQuizzes}/${tracking.totalQuizzes} quiz réussi${tracking.passedQuizzes > 1 ? "s" : ""}` : ""}
                {" · "}temps passé : {formatSeconds(tracking.timeSeconds)}
              </span>
            </div>
            {tracking.status === "completed" && (
              <a
                href={`/api/attestation/${course.id}`}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
              >
                <Award className="h-4 w-4" aria-hidden /> <Download className="h-4 w-4" aria-hidden /> Télécharger mon attestation
              </a>
            )}
          </div>
          <ProgressBar percent={tracking.percent} status={tracking.status} />
        </Card>
      )}

      {evaluation === "todo" && <EvaluationForm courseId={course.id} />}

      {restartedAt && locked && (
        <p role="alert" className="mb-8 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm font-medium text-amber-900">
          Vous avez utilisé toutes vos tentatives à un quiz : reprenez le parcours depuis le début et marquez à nouveau
          chaque contenu comme terminé.
        </p>
      )}

      {(course.description || objectives.length > 0) && (
        <Card className="mb-8 grid gap-6 md:grid-cols-2">
          {course.description && <p className="leading-relaxed text-zinc-700">{course.description}</p>}
          {objectives.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-zinc-900">
                <Target className="h-4 w-4 text-[var(--brand)]" aria-hidden /> Vous saurez à la fin
              </p>
              <ul className="list-disc space-y-1 pl-5 text-sm text-zinc-700">
                {objectives.map((o, i) => (
                  <li key={i}>{o}</li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}

      <div className="space-y-8">
        {course.modules.map((module, index) => (
          <section key={module.id}>
            <h2 className="mb-3 flex items-center gap-3 text-lg font-semibold text-zinc-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand)] text-sm text-[var(--brand-contrast)]">
                {index + 1}
              </span>
              {module.title}
            </h2>
            <div className="space-y-4">
              {module.contents.map((content) => {
                const isDone = done.has(content.id);
                return (
                  <div key={content.id} className="space-y-2">
                    <ContentView content={content} pdfUrl={content.file_path ? pdfUrls[content.file_path] : undefined} />
                    {isLearner && (
                      <form action={toggleContent} className="flex justify-end">
                        <input type="hidden" name="contentId" value={content.id} />
                        <input type="hidden" name="done" value={String(!isDone)} />
                        <button
                          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
                            isDone
                              ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                              : "border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-50"
                          }`}
                        >
                          <Check className="h-4 w-4" aria-hidden />
                          {isDone ? "Terminé (annuler)" : "Marquer comme terminé"}
                        </button>
                      </form>
                    )}
                  </div>
                );
              })}
              {quizzes[module.id] && (
                <QuizCard
                  href={`/learner/${course.id}/quiz/${quizzes[module.id]!.id}`}
                  quiz={quizzes[module.id]!}
                  attempts={attempts.filter((a) => a.quiz_id === quizzes[module.id]!.id)}
                  restartedAt={restartedAt}
                  locked={locked}
                />
              )}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
