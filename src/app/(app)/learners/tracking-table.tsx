"use client";

import { useState } from "react";
import { Award, ChevronDown, Plus, Search, FolderOpen } from "lucide-react";
import Link from "next/link";
import { addCoursesToLearner } from "./actions";
import { ProgressBar, TrackingBadge, DeadlineBadge } from "@/components/course-ui";
import type { Deadline } from "@/lib/deadlines";
import { initials } from "@/lib/branding";
import { filterLearners } from "@/lib/learner-search";
import type { TrackingStatus } from "@/lib/tracking";

const AVATAR_COLORS = ["#7c3aed", "#059669", "#d97706", "#db2777", "#0891b2", "#4f46e5"];

export type PersonTracking = {
  id: string;
  deactivated: boolean;
  fullName: string;
  lastName: string | null;
  displayName: string;
  completed: number;
  inProgress: number;
  notStarted: number;
  percent: number;
  time: string;
  lastActivity: string;
  courses: {
    id: string;
    title: string;
    status: TrackingStatus;
    percent: number;
    time: string;
    quiz: string;
    lastActivity: string;
    attestationHref: string | null;
    deadline: Deadline;
  }[];
};

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? "s" : ""}`;

/** Une ligne par personne ; ses parcours se déplient avec la flèche. */
export function TrackingTable({ people, courses }: { people: PersonTracking[]; courses: { id: string; title: string }[] }) {
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState<string | null>(null);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [showDeactivated, setShowDeactivated] = useState(false);
  const deactivatedCount = people.filter((p) => p.deactivated).length;
  const shown = filterLearners(
    people.filter((p) => showDeactivated || !p.deactivated),
    query,
  );

  const toggle = (id: string) =>
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-0 max-w-sm flex-1">
          <span className="sr-only">Rechercher par nom ou prénom</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher par nom ou prénom"
            className="w-full rounded-xl border border-zinc-300 bg-white py-2.5 pl-9 pr-3 text-sm text-zinc-900"
          />
        </label>
        <p aria-live="polite" className="text-sm text-zinc-600">
          {plural(shown.length, "personne")}
        </p>
        {deactivatedCount > 0 && (
          <label className="flex items-center gap-2 text-sm text-zinc-700">
            <input type="checkbox" checked={showDeactivated} onChange={(e) => setShowDeactivated(e.target.checked)} className="h-4 w-4 accent-[var(--brand)]" />
            Afficher les comptes désactivés ({deactivatedCount})
          </label>
        )}
      </div>

      <ul className="space-y-2">
        {shown.map((person) => {
          const expanded = open.has(person.id);
          const color = AVATAR_COLORS[people.indexOf(person) % AVATAR_COLORS.length];
          const available = courses.filter((c) => !person.courses.some((assigned) => assigned.id === c.id));
          return (
            <li key={person.id} className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
              <div className="flex items-center">
              <button
                type="button"
                onClick={() => toggle(person.id)}
                aria-expanded={expanded}
                aria-controls={`parcours-${person.id}`}
                className="flex min-w-0 flex-1 items-center gap-3 p-4 text-left hover:bg-zinc-50"
              >
                <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-5 gap-y-2">
                <span aria-hidden style={{ backgroundColor: color }} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white">
                  {initials(person.fullName)}
                </span>
                <span className="min-w-40 flex-1">
                  <span className="block font-semibold text-zinc-900">
                    {person.displayName}
                    {person.deactivated && <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">Désactivé</span>}
                  </span>
                  <span className="block text-xs text-zinc-600">
                    {person.courses.length === 0
                      ? "Aucun parcours publié attribué"
                      : `${person.courses.length} parcours · ${plural(person.completed, "terminé")} · ${person.inProgress} en cours${person.notStarted > 0 ? ` · ${plural(person.notStarted, "non commencé")}` : ""}`}
                  </span>
                </span>
                <span className="w-44">
                  <ProgressBar percent={person.percent} status={person.percent === 100 ? "completed" : "in_progress"} />
                </span>
                <span className="w-20 text-sm text-zinc-700">{person.time}</span>
                <span className="w-24 text-sm text-zinc-700">{person.lastActivity}</span>
                </span>
                <ChevronDown className={`h-5 w-5 shrink-0 text-zinc-500 transition ${expanded ? "rotate-180" : ""}`} aria-hidden />
              </button>
              <Link
                href={`/learners/dossier/${person.id}`}
                aria-label={`Ouvrir le dossier de ${person.displayName}`}
                className="mr-2 inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
              >
                <FolderOpen className="h-4 w-4" aria-hidden /> Dossier
              </Link>
              {!person.deactivated && (
                <button
                  type="button"
                  onClick={() => setAdding(adding === person.id ? null : person.id)}
                  aria-expanded={adding === person.id}
                  aria-label={`Ajouter un parcours à ${person.displayName}`}
                  title="Ajouter un parcours"
                  className="mr-4 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--brand)] text-[var(--brand-contrast)] hover:opacity-90"
                >
                  <Plus className="h-5 w-5" aria-hidden />
                </button>
              )}
              </div>

              {adding === person.id &&
                (available.length === 0 ? (
                  <p className="border-t border-zinc-100 p-4 text-sm text-zinc-700">Tous les parcours publiés lui sont déjà attribués.</p>
                ) : (
                  <form
                    action={async (formData) => {
                      await addCoursesToLearner(formData);
                      setAdding(null);
                    }}
                    className="space-y-3 border-t border-zinc-100 p-4"
                  >
                    <input type="hidden" name="learnerId" value={person.id} />
                    <fieldset>
                      <legend className="text-sm font-medium text-zinc-900">Parcours à ajouter</legend>
                      <div className="mt-2 grid max-h-48 gap-2 overflow-y-auto sm:grid-cols-2">
                        {available.map((course) => (
                          <label key={course.id} className="flex items-start gap-2 text-sm text-zinc-900">
                            <input type="checkbox" name="courseId" value={course.id} className="mt-0.5 h-4 w-4 accent-[var(--brand)]" />
                            {course.title}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <button type="submit" className="rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-medium text-[var(--brand-contrast)]">
                      Ajouter
                    </button>
                  </form>
                ))}

              {expanded && person.courses.length === 0 && (
                <p id={`parcours-${person.id}`} className="border-t border-zinc-100 bg-zinc-50 p-4 text-sm text-zinc-700">
                  Pour l&apos;inscrire, ouvrez un parcours publié dans « Mes parcours », bloc « Inscriptions ».
                </p>
              )}

              {expanded && person.courses.length > 0 && (
                <div id={`parcours-${person.id}`} className="overflow-x-auto border-t border-zinc-100 bg-zinc-50">
                  <table className="w-full min-w-[44rem] text-left text-sm">
                    <thead className="text-xs uppercase tracking-wide text-zinc-500">
                      <tr>
                        {["Parcours", "Statut", "Progression", "Temps", "Quiz", "Dernière activité", "Attestation"].map((h) => (
                          <th key={h} className="px-4 py-2 font-medium">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200">
                      {person.courses.map((course) => (
                        <tr key={course.id}>
                          <td className="px-4 py-3 font-medium text-zinc-900">{course.title}</td>
                          <td className="px-4 py-3">
                            <TrackingBadge status={course.status} />
                            <span className="mt-1 block">
                              <DeadlineBadge deadline={course.deadline} />
                            </span>
                          </td>
                          <td className="w-40 px-4 py-3">
                            <ProgressBar percent={course.percent} status={course.status} />
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-zinc-700">{course.time}</td>
                          <td className="px-4 py-3 text-zinc-700">{course.quiz}</td>
                          <td className="px-4 py-3 text-zinc-700">{course.lastActivity}</td>
                          <td className="px-4 py-3">
                            {course.attestationHref ? (
                              <a href={course.attestationHref} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-200">
                                <Award className="h-3.5 w-3.5" aria-hidden /> PDF
                              </a>
                            ) : (
                              <span className="text-zinc-400">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </li>
          );
        })}
        {shown.length === 0 && <li className="rounded-2xl border border-zinc-200 bg-white p-6 text-center text-sm text-zinc-600">{query ? `Personne ne correspond à « ${query} ».` : "Aucun compte actif."}</li>}
      </ul>
    </div>
  );
}
