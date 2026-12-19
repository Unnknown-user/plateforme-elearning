import Link from "next/link";
import { Bell } from "lucide-react";
import { Card } from "@/components/page-header";
import { deadlineLabel } from "@/lib/deadlines";
import { formatFamilyFirst } from "@/lib/learner-search";
import { describeJob, NEW_MEMBER_DAYS, newTeamMembers } from "@/lib/team";
import type { TeamMemberProgress } from "@/lib/team-data";
import { formatDateFr } from "@/lib/tracking";

/** Notifications du manager : nouvelles personnes rattachées, puis échéances proches ou dépassées de son équipe. */
export function TeamNotice({ members, withLink = true }: { members: readonly TeamMemberProgress[]; withLink?: boolean }) {
  const fresh = newTeamMembers(members, new Date());
  const due = members.flatMap((m) => m.courses.filter((c) => c.deadline && c.deadline.state !== "ok").map((c) => ({ member: m, course: c })));
  // Les retards d'abord.
  due.sort((a, b) => a.course.deadline!.daysLeft - b.course.deadline!.daysLeft);
  return (
    <>
      {due.length > 0 && (
        <Card className="mb-8">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-zinc-900">
            <Bell className="h-5 w-5 text-[var(--brand)]" aria-hidden /> Échéances de votre équipe ({due.length})
          </h2>
          <ul className="mt-3 max-h-64 divide-y divide-zinc-100 overflow-y-auto text-sm text-zinc-900">
            {due.map(({ member, course }) => (
              <li key={`${member.id}-${course.courseId}`} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className={course.deadline!.state === "overdue" ? "text-red-800" : undefined}>
                  <strong>{formatFamilyFirst(member.fullName, member.lastName)}</strong>, {course.title} : {deadlineLabel(course.deadline)}
                </span>
                {withLink && (
                  <Link href="/team" className="font-medium text-[var(--brand)] underline">
                    Voir mon équipe
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
      {fresh.length > 0 && (
        <Card className="mb-8">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-zinc-900">
            <Bell className="h-5 w-5 text-[var(--brand)]" aria-hidden /> Nouveau dans votre équipe ({fresh.length})
          </h2>
          <ul className="mt-3 divide-y divide-zinc-100 text-sm text-zinc-900">
            {fresh.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span>
                  <strong>{formatFamilyFirst(m.fullName, m.lastName)}</strong> a été rattaché(e) à votre équipe le {formatDateFr(m.assignedAt)}
                  {describeJob(m) ? ` (${describeJob(m)})` : ""}.
                </span>
                {withLink && (
                  <Link href="/team" className="font-medium text-[var(--brand)] underline">
                    Voir mon équipe
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-zinc-600">Ces notifications restent affichées {NEW_MEMBER_DAYS} jours.</p>
        </Card>
      )}
    </>
  );
}
