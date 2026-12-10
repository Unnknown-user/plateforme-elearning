import Link from "next/link";
import { Bell } from "lucide-react";
import { Card } from "@/components/page-header";
import { formatFamilyFirst } from "@/lib/learner-search";
import { describeJob, NEW_MEMBER_DAYS, newTeamMembers, type TeamMember } from "@/lib/team";
import { formatDateFr } from "@/lib/tracking";

/** Notification du manager : personnes rattachées à son équipe depuis moins de 14 jours. */
export function TeamNotice({ members, withLink = true }: { members: readonly TeamMember[]; withLink?: boolean }) {
  const fresh = newTeamMembers(members, new Date());
  if (fresh.length === 0) return null;
  return (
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
  );
}
