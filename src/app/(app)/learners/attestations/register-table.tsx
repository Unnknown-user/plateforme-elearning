"use client";

import { useState } from "react";
import { Download, Search } from "lucide-react";
import { Card } from "@/components/page-header";
import { normalizeName } from "@/lib/learner-search";

export type RegisterLine = { number: string; completedOn: string; issuedOn: string; name: string; courseTitle: string };

const field = "rounded-lg border border-zinc-400 bg-white p-2.5 text-sm text-zinc-900";

/** Registre filtrable : nom ou numéro (sans tenir compte des accents), parcours et année d'achèvement. */
export function RegisterTable({ lines }: { lines: RegisterLine[] }) {
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState("");
  const [year, setYear] = useState("");

  const courses = [...new Set(lines.map((l) => l.courseTitle))].sort((a, b) => a.localeCompare(b, "fr"));
  // Les dates sont au format jj/mm/aaaa.
  const years = [...new Set(lines.map((l) => l.completedOn.slice(-4)))].sort().reverse();
  const words = normalizeName(query).split(" ").filter(Boolean);
  const shown = lines.filter(
    (l) =>
      words.every((w) => normalizeName(`${l.name} ${l.number}`).includes(w)) &&
      (!course || l.courseTitle === course) &&
      (!year || l.completedOn.endsWith(year)),
  );
  const filtered = Boolean(query || course || year);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="relative">
          <span className="sr-only">Rechercher un nom ou un numéro</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" aria-hidden />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nom ou numéro" className={`${field} w-60 pl-9`} />
        </label>
        <label>
          <span className="sr-only">Parcours</span>
          <select value={course} onChange={(e) => setCourse(e.target.value)} className={field}>
            <option value="">Tous les parcours</option>
            {courses.map((title) => (
              <option key={title} value={title}>{title}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Année d&apos;achèvement</span>
          <select value={year} onChange={(e) => setYear(e.target.value)} className={field}>
            <option value="">Toutes les années</option>
            {years.map((y) => (
              <option key={y} value={y}>Terminé en {y}</option>
            ))}
          </select>
        </label>
        {filtered && (
          <button type="button" onClick={() => { setQuery(""); setCourse(""); setYear(""); }} className="text-sm font-medium text-zinc-900 underline">
            Effacer les filtres
          </button>
        )}
      </div>
      <p role="status" className="mb-3 text-sm text-zinc-600">
        {shown.length} attestation{shown.length > 1 ? "s" : ""} affichée{shown.length > 1 ? "s" : ""} sur {lines.length}
      </p>

      {shown.length === 0 ? (
        <Card><p className="text-sm text-zinc-700">Aucune attestation ne correspond à ces filtres.</p></Card>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-600">
              <tr><th className="p-3 font-medium">Numéro</th><th className="p-3 font-medium">Terminé le</th><th className="p-3 font-medium">Inscrite le</th><th className="p-3 font-medium">Personne</th><th className="p-3 font-medium">Parcours</th><th className="p-3 font-medium"><span className="sr-only">Attestation</span></th></tr>
            </thead>
            <tbody>
              {shown.map((l) => (
                <tr key={l.number} className="border-b border-zinc-100 last:border-0">
                  <td className="whitespace-nowrap p-3 font-mono text-zinc-900">{l.number}</td>
                  <td className="whitespace-nowrap p-3">{l.completedOn}</td>
                  <td className="whitespace-nowrap p-3">{l.issuedOn}</td>
                  <td className="p-3 text-zinc-900">{l.name}</td>
                  <td className="p-3">{l.courseTitle}</td>
                  <td className="p-3 text-right">
                    <a href={`/api/attestations/${l.number}`} className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-zinc-300 bg-white px-3 py-1.5 font-medium text-zinc-900 hover:bg-zinc-50">
                      <Download className="h-4 w-4" aria-hidden /> Télécharger<span className="sr-only"> l&apos;attestation {l.number}</span>
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
