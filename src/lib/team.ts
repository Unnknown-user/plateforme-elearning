// Équipe d'un manager : logique pure, testée dans team.test.ts.

/** Un rattachement reste signalé au manager pendant ce nombre de jours. */
export const NEW_MEMBER_DAYS = 14;

export type TeamMember = {
  id: string;
  fullName: string;
  lastName: string | null;
  jobTitle: string | null;
  department: string | null;
  /** Date du rattachement à ce manager (vide pour les rattachements antérieurs à la notification). */
  assignedAt: string | null;
};

/** Personnes rattachées récemment : elles forment la notification du manager (rien n'est enregistré). */
export function newTeamMembers<T extends { assignedAt: string | null }>(members: readonly T[], now: Date): T[] {
  const limit = now.getTime() - NEW_MEMBER_DAYS * 86_400_000;
  return members
    .filter((m) => m.assignedAt !== null && Date.parse(m.assignedAt) >= limit)
    .sort((a, b) => Date.parse(b.assignedAt!) - Date.parse(a.assignedAt!));
}

/** Une même personne ne peut pas être relancée deux fois pour un parcours dans ce délai (anti-harcèlement). */
export const REMINDER_COOLDOWN_HOURS = 24;
/** Une relance reste affichée chez l'apprenant tant que le parcours n'est pas terminé, dans ce délai. */
export const REMINDER_VISIBLE_DAYS = 14;

/**
 * Parcours à relancer : non terminés, pas déjà relancés récemment, et limités à « courseId » s'il est donné.
 * Retourne les identifiants de parcours.
 */
export function coursesToRemind(
  courses: readonly { courseId: string; status: "not_started" | "in_progress" | "completed" }[],
  recentlyReminded: ReadonlySet<string>,
  courseId?: string,
): string[] {
  return courses
    .filter((c) => c.status !== "completed" && !recentlyReminded.has(c.courseId) && (!courseId || c.courseId === courseId))
    .map((c) => c.courseId);
}

export type Reminder = { courseId: string; senderName: string; createdAt: string };

/** Relances à montrer à l'apprenant : récentes, parcours encore à faire, la plus récente par parcours. */
export function activeReminders(
  reminders: readonly Reminder[],
  openCourseIds: ReadonlySet<string>,
  now: Date,
): Reminder[] {
  const limit = now.getTime() - REMINDER_VISIBLE_DAYS * 86_400_000;
  const latest = new Map<string, Reminder>();
  for (const r of reminders) {
    if (!openCourseIds.has(r.courseId) || Date.parse(r.createdAt) < limit) continue;
    const known = latest.get(r.courseId);
    if (!known || Date.parse(r.createdAt) > Date.parse(known.createdAt)) latest.set(r.courseId, r);
  }
  return [...latest.values()].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

/** « Fonction · Service », sans séparateur orphelin quand une information manque. */
export function describeJob(member: { jobTitle: string | null; department: string | null }): string {
  return [member.jobTitle, member.department].filter(Boolean).join(" · ");
}

type GroupableCourse = { courseId: string; title: string; status: "not_started" | "in_progress" | "completed"; deadline: { state: string } | null };

export type CourseGroup<M, C> = {
  courseId: string;
  title: string;
  rows: { member: M; course: C }[];
  counts: { completed: number; inProgress: number; notStarted: number; overdue: number };
};

/**
 * Vue « par formation » : pour chaque parcours suivi dans l'équipe, une ligne par personne.
 * Dans un parcours, les personnes en retard viennent d'abord, puis celles à faire, les terminées en dernier.
 * Les parcours sont triés par titre.
 */
export function groupByCourse<M extends { id: string; courses: readonly GroupableCourse[] }>(members: readonly M[]): CourseGroup<M, M["courses"][number]>[] {
  type C = M["courses"][number];
  const groups = new Map<string, CourseGroup<M, C>>();
  for (const member of members) {
    for (const course of member.courses) {
      let group = groups.get(course.courseId);
      if (!group) {
        group = { courseId: course.courseId, title: course.title, rows: [], counts: { completed: 0, inProgress: 0, notStarted: 0, overdue: 0 } };
        groups.set(course.courseId, group);
      }
      group.rows.push({ member, course });
      if (course.status === "completed") group.counts.completed++;
      else if (course.status === "in_progress") group.counts.inProgress++;
      else group.counts.notStarted++;
      if (course.deadline?.state === "overdue") group.counts.overdue++;
    }
  }
  const rank = (c: GroupableCourse) => (c.deadline?.state === "overdue" ? 0 : c.status === "completed" ? 2 : 1);
  return [...groups.values()]
    .map((g) => ({ ...g, rows: g.rows.toSorted((a, b) => rank(a.course) - rank(b.course)) }))
    .toSorted((a, b) => a.title.localeCompare(b.title, "fr"));
}
