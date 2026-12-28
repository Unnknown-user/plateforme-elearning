// Calculs des écrans d'accueil (logique pure, testée dans dashboard.test.ts).
import type { Deadline } from "@/lib/deadlines";
import type { CourseTracking } from "@/lib/tracking";

type Row = { learner: { id: string }; course: { id: string; title: string }; tracking: CourseTracking; deadline?: Deadline };

/** Sans activité depuis ce nombre de jours, une inscription non terminée est « à relancer ». */
export const INACTIVE_AFTER_DAYS = 14;

export function completionRate(rows: readonly Row[]): number {
  if (rows.length === 0) return 0;
  return Math.round((rows.filter((r) => r.tracking.status === "completed").length * 100) / rows.length);
}

/** Parcours en retard d'abord, puis inscriptions jamais commencées et les plus anciennement inactives. */
export function toRemind<T extends Row>(rows: readonly T[], now: Date): T[] {
  const limit = now.getTime() - INACTIVE_AFTER_DAYS * 86_400_000;
  const time = (r: Row) => (r.tracking.lastActivityAt ? Date.parse(r.tracking.lastActivityAt) : 0);
  return rows
    .filter((r) => r.deadline?.state === "overdue" || r.tracking.status === "not_started" || (r.tracking.status === "in_progress" && time(r) < limit))
    .sort((a, b) => Number(b.deadline?.state === "overdue") - Number(a.deadline?.state === "overdue") || time(a) - time(b));
}

export type CourseStat = { id: string; title: string; enrolled: number; completed: number; rate: number };

/** Une ligne par parcours, les plus suivis en premier. */
export function courseStats(rows: readonly Row[]): CourseStat[] {
  const byCourse = new Map<string, Row[]>();
  for (const row of rows) byCourse.set(row.course.id, [...(byCourse.get(row.course.id) ?? []), row]);
  return [...byCourse.values()]
    .map((list) => ({
      id: list[0]!.course.id,
      title: list[0]!.course.title,
      enrolled: list.length,
      completed: list.filter((r) => r.tracking.status === "completed").length,
      rate: completionRate(list),
    }))
    .sort((a, b) => b.enrolled - a.enrolled || a.title.localeCompare(b.title, "fr"));
}

export type CourseBreakdown = { id: string; title: string; total: number; completed: number; inProgress: number; notStarted: number; overdue: number };

/** Répartition des états par parcours ; les parcours avec le plus de retards d'abord, puis les plus suivis. */
export function courseBreakdown(rows: readonly Pick<Row, "course" | "tracking" | "deadline">[]): CourseBreakdown[] {
  const byCourse = new Map<string, CourseBreakdown>();
  for (const { course, tracking, deadline } of rows) {
    const item = byCourse.get(course.id) ?? { id: course.id, title: course.title, total: 0, completed: 0, inProgress: 0, notStarted: 0, overdue: 0 };
    item.total++;
    if (tracking.status === "completed") item.completed++;
    else if (tracking.status === "in_progress") item.inProgress++;
    else item.notStarted++;
    if (deadline?.state === "overdue") item.overdue++;
    byCourse.set(course.id, item);
  }
  return [...byCourse.values()].sort((a, b) => b.overdue - a.overdue || b.total - a.total || a.title.localeCompare(b.title, "fr"));
}

/** La formation à proposer à l'apprenant : la dernière entamée, sinon la première à commencer. */
export function nextCourse<T extends Row>(rows: readonly T[]): T | null {
  const started = rows
    .filter((r) => r.tracking.status === "in_progress")
    .sort((a, b) => Date.parse(b.tracking.lastActivityAt ?? "") - Date.parse(a.tracking.lastActivityAt ?? ""));
  return started[0] ?? rows.find((r) => r.tracking.status === "not_started") ?? null;
}

/**
 * Notifications de l'apprenant, déduites de son suivi (rien n'est enregistré) : un parcours reste
 * « nouveau » tant qu'il n'est pas commencé, une attestation reste signalée une fois le parcours terminé.
 */
export function learnerNotices<T extends Row>(rows: readonly T[]): { newCourses: T[]; documents: T[] } {
  return {
    newCourses: rows.filter((r) => r.tracking.status === "not_started"),
    documents: rows.filter((r) => r.tracking.status === "completed"),
  };
}

export type SetupStep ={ label: string; href: string; done: boolean };

export function setupSteps(input: { branded: boolean; courses: number; learners: number; enrollments: number }): SetupStep[] {
  return [
    { label: "Mettez la plateforme à vos couleurs", href: "/settings", done: input.branded },
    { label: "Publiez votre premier parcours", href: "/courses", done: input.courses > 0 },
    { label: "Invitez vos apprenants", href: "/users", done: input.learners > 0 },
    { label: "Inscrivez-les à un parcours", href: "/courses", done: input.enrollments > 0 },
  ];
}

export type LearnerSummary<T> = {
  learnerId: string;
  rows: T[];
  completed: number;
  inProgress: number;
  notStarted: number;
  /** Moyenne des progressions de ses parcours. */
  percent: number;
  timeSeconds: number;
  lastActivityAt: string | null;
};

/** Regroupe le suivi par personne, en gardant l'ordre des lignes reçues (triées par nom). */
export function groupByLearner<T extends Row>(rows: readonly T[]): LearnerSummary<T>[] {
  const groups = new Map<string, T[]>();
  for (const row of rows) groups.set(row.learner.id, [...(groups.get(row.learner.id) ?? []), row]);
  return [...groups].map(([learnerId, list]) => {
    const count = (status: CourseTracking["status"]) => list.filter((r) => r.tracking.status === status).length;
    const dates = list.flatMap((r) => (r.tracking.lastActivityAt ? [r.tracking.lastActivityAt] : []));
    return {
      learnerId,
      rows: list,
      completed: count("completed"),
      inProgress: count("in_progress"),
      notStarted: count("not_started"),
      percent: Math.round(list.reduce((sum, r) => sum + r.tracking.percent, 0) / list.length),
      timeSeconds: list.reduce((sum, r) => sum + r.tracking.timeSeconds, 0),
      lastActivityAt: dates.sort((a, b) => Date.parse(b) - Date.parse(a))[0] ?? null,
    };
  });
}
