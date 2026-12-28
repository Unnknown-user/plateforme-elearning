"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { DeadlineBadge, ProgressBar, TrackingBadge } from "@/components/course-ui";
import { Card } from "@/components/page-header";
import { initials } from "@/lib/branding";
import type { Deadline } from "@/lib/deadlines";
import { filterLearners, formatFamilyFirst, normalizeName } from "@/lib/learner-search";
import { groupByCourse } from "@/lib/team";
import type { TrackingStatus } from "@/lib/tracking";
import { RemindForm } from "./remind-form";

// Données réduites au strict nécessaire : ce que le manager voit à l'écran, rien de plus (ni temps passé, ni notes).
export type TeamListCourse = {
  courseId: string;
  title: string;
  status: TrackingStatus;
  percent: number;
  /** Texte prêt à afficher, calculé côté serveur (« Vu le 12/12/2026 » ou « Pas encore commencé »). */
  activity: string;
  deadline: Deadline;
  /** Pourquoi la relance est impossible (vide si elle est possible). */
  blockedReason?: string;
};

export type TeamListMember = {
  id: string;
  fullName: string;
  lastName: string | null;
  job: string;
  percent: number;
  remindBlockedReason?: string;
  courses: TeamListCourse[];
};

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? "s" : ""}`;

/** Équipe du manager : recherche par nom ou prénom, parcours de chaque personne repliables. */
export function TeamList({ members }: { members: TeamListMember[] }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [view, setView] = useState<"person" | "course">("person");
  const shown = filterLearners(members, query);
  const groups = useMemo(() => groupByCourse(members), [members]);
  const shownGroups = groups.filter((g) => normalizeName(g.title).includes(normalizeName(query)));
  const byCourse = view === "course";
  // Un seul parcours trouvé : on l'ouvre directement, c'est ce que le manager cherchait.
  const groupOpen = (id: string) => open.has(id) || (query.trim() !== "" && shownGroups.length === 1);
  const switchView = (next: "person" | "course") => {
    setView(next);
    setQuery("");
    setOpen(new Set());
  };

  const toggle = (id: string) =>
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Affichage" className="inline-flex rounded-xl border border-zinc-300 bg-white p-0.5 text-sm">
          {([["person", "Par personne"], ["course", "Par formation"]] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => switchView(id)}
              aria-pressed={view === id}
              className={`rounded-lg px-3 py-1.5 font-medium ${view === id ? "bg-[var(--brand)] text-[var(--brand-contrast)]" : "text-zinc-700 hover:bg-zinc-50"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="relative min-w-0 max-w-sm flex-1">
          <span className="sr-only">{byCourse ? "Rechercher une formation" : "Rechercher par nom ou prénom"}</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={byCourse ? "Rechercher une formation" : "Rechercher par nom ou prénom"}
            className="w-full rounded-xl border border-zinc-300 bg-white py-2.5 pl-9 pr-3 text-sm text-zinc-900"
          />
        </label>
        <p aria-live="polite" className="text-sm text-zinc-600">
          {byCourse ? `${shownGroups.length} formation${shownGroups.length > 1 ? "s" : ""}` : plural(shown.length, "personne")}
        </p>
        {(byCourse ? groups.length : members.length) > 1 && (
          <button
            type="button"
            onClick={() => {
              const ids = (byCourse ? groups.map((g) => g.courseId) : members.map((m) => m.id));
              setOpen(open.size === ids.length ? new Set() : new Set(ids));
            }}
            className="text-sm font-medium text-[var(--brand)] hover:underline"
          >
            {open.size === (byCourse ? groups.length : members.length) ? "Tout replier" : "Tout déplier"}
          </button>
        )}
      </div>

      {byCourse ? (
        <ul className="space-y-3">
          {shownGroups.map((group) => {
            const expanded = groupOpen(group.courseId);
            const { completed, inProgress, notStarted, overdue } = group.counts;
            return (
              <li key={group.courseId}>
                <Card className="!p-0">
                  <button
                    type="button"
                    onClick={() => toggle(group.courseId)}
                    aria-expanded={expanded}
                    aria-controls={`formation-${group.courseId}`}
                    className="flex w-full items-center gap-4 p-4 text-left"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-semibold leading-snug text-zinc-900">{group.title}</span>
                      <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-zinc-600">
                        <span>{plural(group.rows.length, "personne")}</span>
                        <span>{plural(completed, "terminé")}</span>
                        <span>{inProgress} en cours</span>
                        {notStarted > 0 && <span>{notStarted} non commencé{notStarted > 1 ? "s" : ""}</span>}
                        {overdue > 0 && <span className="font-medium text-red-700">{overdue} en retard</span>}
                      </span>
                    </span>
                    <ChevronDown className={`h-5 w-5 shrink-0 text-zinc-500 transition ${expanded ? "rotate-180" : ""}`} aria-hidden />
                  </button>
                  {expanded && (
                    <ul id={`formation-${group.courseId}`} className="divide-y divide-zinc-100 border-t border-zinc-100 px-4 text-sm">
                      {group.rows.map(({ member, course: c }) => (
                        <li key={member.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
                          <span className="min-w-[14rem] flex-1">
                            <span className="block font-medium text-zinc-900">{formatFamilyFirst(member.fullName, member.lastName)}</span>
                            <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                              <TrackingBadge status={c.status} />
                              <DeadlineBadge deadline={c.deadline} />
                              <span className="text-xs text-zinc-500">{c.activity}</span>
                            </span>
                          </span>
                          <span className="w-28 shrink-0">
                            <ProgressBar percent={c.percent} status={c.status} />
                          </span>
                          <div className="w-full shrink-0 sm:w-72">
                            <RemindForm userId={member.id} courseId={c.courseId} label="Relancer" compact disabledReason={c.blockedReason} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              </li>
            );
          })}
          {shownGroups.length === 0 && <li className="rounded-2xl border border-zinc-200 bg-white p-6 text-center text-sm text-zinc-600">{query ? `Aucune formation ne correspond à « ${query} ».` : "Aucun parcours suivi dans l'équipe."}</li>}
        </ul>
      ) : (
      <ul className="space-y-3">
        {shown.map((member) => {
          const expanded = open.has(member.id);
          const done = member.courses.filter((c) => c.status === "completed").length;
          return (
            <li key={member.id}>
              <Card className="!p-0">
                <div className="flex flex-wrap items-center gap-4 p-4">
                  <button
                    type="button"
                    onClick={() => toggle(member.id)}
                    aria-expanded={expanded}
                    aria-controls={`equipe-${member.id}`}
                    className="flex min-w-0 flex-1 items-center gap-4 text-left"
                  >
                    <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-sm font-semibold text-[var(--brand-contrast)]">
                      {initials(member.fullName)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-zinc-900">{formatFamilyFirst(member.fullName, member.lastName)}</span>
                      <span className="block text-sm text-zinc-600">
                        {member.job && `${member.job} · `}
                        {member.courses.length === 0 ? "Aucun parcours" : `${member.courses.length} parcours, ${plural(done, "terminé")}`}
                      </span>
                    </span>
                    {member.courses.length > 0 && (
                      <span className="w-40 shrink-0">
                        <ProgressBar percent={member.percent} status={member.percent === 100 ? "completed" : "in_progress"} />
                      </span>
                    )}
                    <ChevronDown className={`h-5 w-5 shrink-0 text-zinc-500 transition ${expanded ? "rotate-180" : ""}`} aria-hidden />
                  </button>
                  {/* Largeur fixe : les barres de progression restent alignées d'une personne à l'autre, avec ou sans message. */}
                  <div className="w-full shrink-0 sm:w-72">
                    {member.courses.length > 0 && <RemindForm userId={member.id} label="Relancer" disabledReason={member.remindBlockedReason} />}
                  </div>
                </div>

                {expanded &&
                  (member.courses.length === 0 ? (
                    <p id={`equipe-${member.id}`} className="border-t border-zinc-100 px-4 py-3 text-sm text-zinc-600">
                      Aucun parcours attribué pour le moment.
                    </p>
                  ) : (
                    <ul id={`equipe-${member.id}`} className="divide-y divide-zinc-100 border-t border-zinc-100 px-4 text-sm">
                      {member.courses.map((c) => (
                        <li key={c.courseId} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3.5">
                          <span className="min-w-[16rem] flex-1">
                            <span className="block text-base font-semibold leading-snug text-zinc-900">{c.title}</span>
                            <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                              <TrackingBadge status={c.status} />
                              <DeadlineBadge deadline={c.deadline} />
                              <span className="text-xs text-zinc-500">{c.activity}</span>
                            </span>
                          </span>
                          <span className="w-28 shrink-0">
                            <ProgressBar percent={c.percent} status={c.status} />
                          </span>
                          <div className="w-full shrink-0 sm:w-72">
                            <RemindForm userId={member.id} courseId={c.courseId} label="Relancer" compact disabledReason={c.blockedReason} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  ))}
              </Card>
            </li>
          );
        })}
        {shown.length === 0 && <li className="rounded-2xl border border-zinc-200 bg-white p-6 text-center text-sm text-zinc-600">Personne ne correspond à « {query} ».</li>}
      </ul>
      )}
    </div>
  );
}
