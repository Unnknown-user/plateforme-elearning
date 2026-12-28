"use client";

import { useActionState, useState } from "react";
import { FileUp, Loader2, Sparkles } from "lucide-react";
import { createCourseWithAi } from "../ai-actions";
import type { FormState } from "../actions";

const field = "mt-1 w-full rounded-lg border border-zinc-400 bg-white p-2.5 text-sm text-zinc-900";

/**
 * Importer un document en tête de « Mes parcours » : l'IA en tire un parcours en brouillon (objectifs, modules, quiz),
 * à relire avant publication. Même action serveur que « Nouveau parcours → Créer avec l'IA ».
 */
export function ImportDocument() {
  const [state, action, pending] = useActionState<FormState, FormData>(createCourseWithAi, { error: null });
  const [fileName, setFileName] = useState<string | null>(null);

  return (
    <form action={action} className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50 px-4 py-8 text-center transition hover:border-[var(--brand)] hover:bg-white focus-within:border-[var(--brand)]">
        <FileUp className="h-8 w-8 text-zinc-500" aria-hidden />
        <span className="text-sm font-medium text-zinc-900">{fileName ?? "Glissez votre document ici, ou cliquez pour le choisir"}</span>
        <span className="text-xs text-zinc-600">PDF, 10 Mo maximum</span>
        <input name="file" type="file" accept="application/pdf" className="sr-only" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)} />
      </label>

      <details className="text-sm">
        <summary className="cursor-pointer font-medium text-zinc-900">… ou coller un texte</summary>
        <textarea name="text" rows={5} maxLength={100000} placeholder="Procédure, consignes, notes…" className={field} />
      </details>

      <label className="block text-sm font-medium text-zinc-900">
        À qui s&apos;adresse la formation ? <span className="font-normal text-zinc-600">(facultatif)</span>
        <input name="audience" maxLength={200} placeholder="Ex. : nouveaux vendeurs en magasin" className={field} />
      </label>

      {state.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand)] px-5 py-2.5 text-sm font-medium text-[var(--brand-contrast)] disabled:opacity-70"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Sparkles className="h-4 w-4" aria-hidden />}
        {pending ? "L'IA prépare le parcours (1 à 2 minutes)…" : "Créer une base de formation"}
      </button>
      <p className="text-xs text-zinc-600">
        Le document est envoyé à Anthropic avec la clé de votre organisme. N&apos;y mettez pas de données personnelles. Le résultat est un
        brouillon à relire avant publication.
      </p>
    </form>
  );
}
