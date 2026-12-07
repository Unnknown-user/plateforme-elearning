"use client";

import { useActionState, useRef } from "react";
import type { FormState } from "../courses/actions";
import { addDocument } from "./actions";

const field = "mt-1 w-full rounded-lg border border-zinc-400 bg-white p-2.5 text-sm text-zinc-900";

export function DocumentForm() {
  const ref = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<FormState, FormData>(async (prev, data) => {
    const result = await addDocument(prev, data);
    if (!result.error) ref.current?.reset();
    return result;
  }, { error: null });

  return (
    <form ref={ref} action={action} className="space-y-3">
      <label className="block text-sm font-medium text-zinc-900">
        Titre
        <input name="title" required maxLength={120} placeholder="Ex. : Règlement intérieur, extrait de la convention collective" className={field} />
      </label>
      <label className="block text-sm font-medium text-zinc-900">
        PDF <span className="font-normal text-zinc-600">(10 Mo maximum, avec du texte sélectionnable : les scans ne sont pas lus)</span>
        <input name="file" type="file" accept="application/pdf" className={field} />
      </label>
      <label className="block text-sm font-medium text-zinc-900">
        … ou texte
        <textarea name="body" rows={4} maxLength={50000} className={field} />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-medium text-[var(--brand-contrast)] disabled:opacity-60">
        {pending ? "Ajout…" : "Ajouter le document"}
      </button>
    </form>
  );
}
