// Équipe d'un manager (côté serveur uniquement).
//
// Un manager n'est pas forcément du personnel : ce peut être un apprenant. Les règles d'accès de la base
// ne lui donnent donc pas la lecture des traces d'autrui, et on ne les élargit pas pour lui. Ici, la clé
// « secret » est utilisée avec trois garde-fous :
//  1. l'identité du manager et son organisme viennent de la session (jamais d'un paramètre) ;
//  2. les personnes lues sont UNIQUEMENT celles dont manager_id est cet identifiant, dans cet organisme ;
//  3. chaque requête est limitée à cet organisme.
// ⚠️ À REVOIR AVANT MISE EN VENTE : audit de cet usage de la clé « secret » (voir CLAUDE.md, sécurité).
import "server-only";
import { deactivatedIds } from "@/lib/deactivated";
import { computeDeadline, type Deadline } from "@/lib/deadlines";
import { sortByFamilyName } from "@/lib/learner-search";
import { createAdminClient, hasAdminKey } from "@/lib/supabase/admin";
import { REMINDER_COOLDOWN_HOURS, type TeamMember } from "@/lib/team";
import { buildTracking, type CourseTracking } from "@/lib/tracking";

type Manager = { id: string; organization: { id: string } };

type ProfileRow = {
  id: string;
  full_name: string;
  last_name: string | null;
  job_title: string | null;
  department: string | null;
  manager_assigned_at: string | null;
};

/** Léger (une seule requête) : sert au menu, affiché sur chaque page. */
export async function hasTeamMembers(manager: Manager): Promise<boolean> {
  if (!hasAdminKey()) return false;
  const { count } = await createAdminClient()
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", manager.organization.id)
    .eq("manager_id", manager.id);
  return (count ?? 0) > 0;
}

/** Personnes rattachées à ce manager, comptes désactivés exclus. Vide si la clé « secret » manque. */
export async function listTeamMembers(manager: Manager): Promise<TeamMember[]> {
  if (!hasAdminKey()) return [];
  const { data } = await createAdminClient()
    .from("profiles")
    .select("id, full_name, last_name, job_title, department, manager_assigned_at")
    .eq("organization_id", manager.organization.id)
    .eq("manager_id", manager.id)
    .returns<ProfileRow[]>();
  const inactive = await deactivatedIds((data ?? []).map((p) => p.id));
  return sortByFamilyName(
    (data ?? [])
      .filter((p) => !inactive.has(p.id))
      .map((p) => ({
        id: p.id,
        fullName: p.full_name,
        lastName: p.last_name,
        jobTitle: p.job_title,
        department: p.department,
        assignedAt: p.manager_assigned_at,
      })),
  );
}

export type TeamCourseProgress = {
  courseId: string;
  title: string;
  tracking: CourseTracking;
  /** Vrai si la personne a déjà été relancée pour ce parcours pendant le délai d'attente. */
  recentlyReminded: boolean;
  deadline: Deadline;
};
export type TeamMemberProgress = TeamMember & { courses: TeamCourseProgress[] };

type CourseRaw = { id: string; title: string; modules: { id: string; contents: { id: string }[] }[] };

/** Avancement de chaque personne de l'équipe dans les parcours publiés auxquels elle est inscrite. */
export async function loadTeamProgress(manager: Manager): Promise<TeamMemberProgress[]> {
  const members = await listTeamMembers(manager);
  if (members.length === 0) return [];

  const service = createAdminClient();
  const orgId = manager.organization.id;
  const ids = members.map((m) => m.id);

  const { data: courseRows } = await service
    .from("courses")
    .select("id, title, modules(id, contents(id))")
    .eq("organization_id", orgId)
    .eq("status", "published")
    .returns<CourseRaw[]>();
  const courses = courseRows ?? [];
  const moduleIds = courses.flatMap((c) => c.modules.map((m) => m.id));

  const since = new Date(Date.now() - REMINDER_COOLDOWN_HOURS * 3_600_000).toISOString();
  const [quizzes, enrollments, groupMembers, completions, times, attempts, reminders] = await Promise.all([
    moduleIds.length
      ? service.from("quizzes").select("id, module_id").eq("organization_id", orgId).in("module_id", moduleIds).returns<{ id: string; module_id: string }[]>()
      : { data: [] as { id: string; module_id: string }[] },
    service.from("enrollments").select("learner_id, course_id, created_at").eq("organization_id", orgId).in("learner_id", ids).returns<{ learner_id: string; course_id: string; created_at: string }[]>(),
    service.from("group_members").select("group_id, learner_id, created_at").eq("organization_id", orgId).in("learner_id", ids).returns<{ group_id: string; learner_id: string; created_at: string }[]>(),
    service
      .from("content_completions")
      .select("learner_id, content_id, completed_at")
      .eq("organization_id", orgId)
      .in("learner_id", ids)
      .returns<{ learner_id: string; content_id: string; completed_at: string }[]>(),
    service
      .from("course_time")
      .select("learner_id, course_id, seconds, first_seen_at, last_seen_at")
      .eq("organization_id", orgId)
      .in("learner_id", ids)
      .returns<{ learner_id: string; course_id: string; seconds: number; first_seen_at: string; last_seen_at: string }[]>(),
    service
      .from("quiz_attempts")
      .select("learner_id, quiz_id, score_percent, passed, created_at")
      .eq("organization_id", orgId)
      .in("learner_id", ids)
      .order("created_at")
      .returns<{ learner_id: string; quiz_id: string; score_percent: number; passed: boolean; created_at: string }[]>(),
    service
      .from("reminders")
      .select("learner_id, course_id")
      .eq("organization_id", orgId)
      .in("learner_id", ids)
      .gte("created_at", since)
      .returns<{ learner_id: string; course_id: string }[]>(),
  ]);
  const reminded = new Set((reminders.data ?? []).map((r) => `${r.learner_id}:${r.course_id}`));

  const groupIds = [...new Set((groupMembers.data ?? []).map((g) => g.group_id))];
  const { data: groupEnrollments } = groupIds.length
    ? await service.from("group_enrollments").select("group_id, course_id, created_at").eq("organization_id", orgId).in("group_id", groupIds).returns<{ group_id: string; course_id: string; created_at: string }[]>()
    : { data: [] as { group_id: string; course_id: string; created_at: string }[] };

  // Même règle d'accès que partout : inscription individuelle OU par un groupe dont on est membre.
  // On garde la date d'inscription la plus ancienne : elle sert de départ au délai.
  const enrolled = new Map<string, string>();
  const enroll = (key: string, at: string) => {
    const known = enrolled.get(key);
    if (!known || Date.parse(at) < Date.parse(known)) enrolled.set(key, at);
  };
  for (const e of enrollments.data ?? []) enroll(`${e.learner_id}:${e.course_id}`, e.created_at);
  for (const member of groupMembers.data ?? []) {
    for (const ge of groupEnrollments ?? []) {
      if (ge.group_id !== member.group_id) continue;
      enroll(`${member.learner_id}:${ge.course_id}`, Date.parse(ge.created_at) > Date.parse(member.created_at) ? ge.created_at : member.created_at);
    }
  }
  const { data: dueRows } = await service
    .from("courses")
    .select("id, due_days, due_set_at")
    .eq("organization_id", orgId)
    .not("due_days", "is", null)
    .returns<{ id: string; due_days: number; due_set_at: string | null }[]>();
  const dues = new Map((dueRows ?? []).map((d) => [d.id, d]));
  const now = new Date();

  const quizzesByModule = new Map((quizzes.data ?? []).map((q) => [q.module_id, q.id]));
  return members.map((member) => ({
    ...member,
    courses: courses
      .filter((course) => enrolled.has(`${member.id}:${course.id}`))
      .map((course) => {
        const time = (times.data ?? []).find((t) => t.learner_id === member.id && t.course_id === course.id);
        const quizIds = course.modules.flatMap((m) => (quizzesByModule.has(m.id) ? [quizzesByModule.get(m.id)!] : []));
        const tracking = buildTracking({
            structure: { contentIds: course.modules.flatMap((m) => m.contents.map((c) => c.id)), quizIds },
            completions: (completions.data ?? [])
              .filter((c) => c.learner_id === member.id)
              .map((c) => ({ contentId: c.content_id, completedAt: c.completed_at })),
            attempts: (attempts.data ?? [])
              .filter((a) => a.learner_id === member.id)
              .map((a) => ({ quizId: a.quiz_id, scorePercent: a.score_percent, passed: a.passed, createdAt: a.created_at })),
            timeSeconds: time?.seconds ?? 0,
            timeFirstSeenAt: time?.first_seen_at ?? null,
            timeLastSeenAt: time?.last_seen_at ?? null,
        });
        const due = dues.get(course.id);
        return {
          courseId: course.id,
          title: course.title,
          recentlyReminded: reminded.has(`${member.id}:${course.id}`),
          tracking,
          deadline: computeDeadline(
            {
              dueDays: due?.due_days ?? null,
              dueSetAt: due?.due_set_at ?? null,
              enrolledAt: enrolled.get(`${member.id}:${course.id}`) ?? null,
              completed: tracking.status === "completed",
            },
            now,
          ),
        };
      }),
  }));
}
