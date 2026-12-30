"use client";

import { useActionState, useState } from "react";
import { Check } from "lucide-react";
import { Card } from "@/components/page-header";
import { CONVENTION_TITLE_MAX } from "@/lib/convention-rules";
import { normalizeName } from "@/lib/learner-search";
import { addConvention, type ConventionState } from "./actions";

const field = "mt-1 w-full rounded-lg border border-zinc-400 bg-white p-2.5 text-zinc-900";

export function ConventionForm({ courses, learners }: { courses: { id: string; title: string }[]; learners: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState<ConventionState, FormData>(addConvention, { status: "idle", message: null });
  const [query, setQuery] = useState("");
  const wanted = normalizeName(query);
  return (
    <Card className="mb-6">
      <details>
        <summary className="cursor-pointer text-lg font-semibold text-zinc-900">Déposer une convention signée</summary>
        <form action={action} className="mt-4 max-w-2xl space-y-4">
          <label className="block text-sm font-medium text-zinc-900">
            Intitulé
            <input name="title" required maxLength={CONVENTION_TITLE_MAX} placeholder="Convention avec l'entreprise X" className={field} />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-zinc-900">
              Parcours concerné
              <select name="courseId" required defaultValue="" className={field}>
                <option value="" disabled>Choisir…</option>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium text-zinc-900">
              Signée le <span className="font-normal text-zinc-600">(facultatif)</span>
              <input type="date" name="signedOn" className={field} />
            </label>
          </div>
          <label className="block text-sm font-medium text-zinc-900">
            Document <span className="font-normal text-zinc-600">(PDF, 10 Mo maximum)</span>
            <input type="file" name="file" accept="application/pdf" required className={`${field} text-sm`} />
          </label>
          <fieldset>
            <legend className="text-sm font-medium text-zinc-900">
              Personnes concernées <span className="font-normal text-zinc-600">(aucune cochée = tous les inscrits au parcours)</span>
            </legend>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un nom" aria-label="Rechercher une personne" className={field} />
            <ul className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-zinc-200 p-2">
              {learners.map((l) => (
                // Masquées plutôt que retirées : une case cochée reste envoyée pendant la recherche.
                <li key={l.id} hidden={!normalizeName(l.name).includes(wanted)}>
                  <label className="flex items-center gap-2 py-1 text-sm text-zinc-900"><input type="checkbox" name="learnerId" value={l.id} /> {l.name}</label>
                </li>
              ))}
            </ul>
          </fieldset>
          {state.message && (
            <p role={state.status === "error" ? "alert" : "status"} className={`flex items-center gap-2 text-sm ${state.status === "error" ? "text-red-700" : "text-green-700"}`}>
              {state.status === "success" && <Check className="h-4 w-4" aria-hidden />}
              {state.message}
            </p>
          )}
          <button type="submit" disabled={pending} className="rounded-lg bg-[var(--brand)] px-5 py-2.5 font-medium text-[var(--brand-contrast)] disabled:opacity-60">
            {pending ? "Envoi…" : "Enregistrer la convention"}
          </button>
        </form>
      </details>
    </Card>
  );
}
