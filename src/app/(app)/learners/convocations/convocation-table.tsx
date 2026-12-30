"use client";

import { useState } from "react";
import { Download, Search } from "lucide-react";
import { Card } from "@/components/page-header";
import { normalizeName } from "@/lib/learner-search";

export type ConvocationLine = { id: string; name: string; courseTitle: string; convokedOn: string; acknowledgedOn: string | null };

const field = "rounded-lg border border-zinc-400 bg-white p-2.5 text-sm text-zinc-900";

/** Liste filtrable : nom (sans tenir compte des accents), parcours et état de réception. */
export function ConvocationTable({ lines }: { lines: ConvocationLine[] }) {
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState("");
  const [status, setStatus] = useState<"all" | "waiting" | "done">("all");

  const courses = [...new Set(lines.map((l) => l.courseTitle))].sort((a, b) => a.localeCompare(b, "fr"));
  const words = normalizeName(query).split(" ").filter(Boolean);
  const shown = lines.filter(
    (l) =>
      words.every((w) => normalizeName(l.name).includes(w)) &&
      (!course || l.courseTitle === course) &&
      (status === "all" || (status === "done") === Boolean(l.acknowledgedOn)),
  );
  const filtered = Boolean(query || course || status !== "all");

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="relative">
          <span className="sr-only">Rechercher une personne</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" aria-hidden />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un nom" className={`${field} w-60 pl-9`} />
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
          <span className="sr-only">État de réception</span>
          <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className={field}>
            <option value="all">Toutes les réceptions</option>
            <option value="waiting">En attente</option>
            <option value="done">Confirmées</option>
          </select>
        </label>
        {filtered && (
          <button type="button" onClick={() => { setQuery(""); setCourse(""); setStatus("all"); }} className="text-sm font-medium text-zinc-900 underline">
            Effacer les filtres
          </button>
        )}
      </div>
      <p role="status" className="mb-3 text-sm text-zinc-600">
        {shown.length} convocation{shown.length > 1 ? "s" : ""} affichée{shown.length > 1 ? "s" : ""} sur {lines.length}
      </p>

      {shown.length === 0 ? (
        <Card><p className="text-sm text-zinc-700">Aucune convocation ne correspond à ces filtres.</p></Card>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-600">
              <tr><th className="p-3 font-medium">Personne</th><th className="p-3 font-medium">Parcours</th><th className="p-3 font-medium">Convoqué le</th><th className="p-3 font-medium">Réception</th><th className="p-3 font-medium"><span className="sr-only">Document</span></th></tr>
            </thead>
            <tbody>
              {shown.map((l) => (
                <tr key={l.id} className="border-b border-zinc-100 last:border-0">
                  <td className="p-3 text-zinc-900">{l.name}</td>
                  <td className="p-3">{l.courseTitle}</td>
                  <td className="whitespace-nowrap p-3">{l.convokedOn}</td>
                  <td className="whitespace-nowrap p-3">{l.acknowledgedOn ? <span className="text-emerald-700">Confirmée le {l.acknowledgedOn}</span> : <span className="text-amber-700">En attente</span>}</td>
                  <td className="p-3 text-right">
                    <a href={`/api/convocations/${l.id}`} className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-zinc-300 bg-white px-3 py-1.5 font-medium text-zinc-900 hover:bg-zinc-50">
                      <Download className="h-4 w-4" aria-hidden /> Télécharger<span className="sr-only"> la convocation de {l.name}</span>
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
