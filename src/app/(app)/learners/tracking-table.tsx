"use client";

import { useState } from "react";
import { Award, ChevronDown, Search } from "lucide-react";
import { ProgressBar, TrackingBadge } from "@/components/course-ui";
import { initials } from "@/lib/branding";
import { filterLearners } from "@/lib/learner-search";
import type { TrackingStatus } from "@/lib/tracking";

const AVATAR_COLORS = ["#7c3aed", "#059669", "#d97706", "#db2777", "#0891b2", "#4f46e5"];

export type PersonTracking = {
  id: string;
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
  }[];
};

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? "s" : ""}`;

/** Une ligne par personne ; ses parcours se déplient avec la flèche. */
export function TrackingTable({ people }: { people: PersonTracking[] }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Set<string>>(new Set());
  const shown = filterLearners(people, query);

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
      </div>

      <ul className="space-y-2">
        {shown.map((person) => {
          const expanded = open.has(person.id);
          const color = AVATAR_COLORS[people.indexOf(person) % AVATAR_COLORS.length];
          return (
            <li key={person.id} className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
              <button
                type="button"
                onClick={() => toggle(person.id)}
                aria-expanded={expanded}
                aria-controls={`parcours-${person.id}`}
                className="flex w-full items-center gap-3 p-4 text-left hover:bg-zinc-50"
              >
                <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-5 gap-y-2">
                <span aria-hidden style={{ backgroundColor: color }} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white">
                  {initials(person.fullName)}
                </span>
                <span className="min-w-40 flex-1">
                  <span className="block font-semibold text-zinc-900">{person.displayName}</span>
                  <span className="block text-xs text-zinc-600">
                    {person.courses.length} parcours · {plural(person.completed, "terminé")} · {person.inProgress} en cours
                    {person.notStarted > 0 ? ` · ${plural(person.notStarted, "non commencé")}` : ""}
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

              {expanded && (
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
        {shown.length === 0 && <li className="rounded-2xl border border-zinc-200 bg-white p-6 text-center text-sm text-zinc-600">Personne ne correspond à « {query} ».</li>}
      </ul>
    </div>
  );
}
