"use client";

import { useActionState } from "react";
import { Check } from "lucide-react";
import { Card } from "@/components/page-header";
import { EVAL_QUESTIONS, EVAL_TEXT_MAX, RATING_LABELS } from "@/lib/evaluation";
import { submitEvaluation, type EvaluationState } from "./evaluation-actions";

const field = "mt-1 w-full rounded-lg border border-zinc-400 bg-white p-2.5 text-zinc-900";

/** Évaluation à chaud proposée une fois le parcours terminé. Facultative : l'attestation reste téléchargeable sans elle. */
export function EvaluationForm({ courseId }: { courseId: string }) {
  const [state, action, pending] = useActionState<EvaluationState, FormData>(submitEvaluation.bind(null, courseId), { status: "idle", message: null });

  if (state.status === "success") {
    return (
      <Card className="mb-8 flex items-center gap-3 border-emerald-200 bg-emerald-50">
        <Check className="h-5 w-5 text-emerald-700" aria-hidden />
        <p className="text-sm font-medium text-emerald-900">{state.message}</p>
      </Card>
    );
  }

  return (
    <Card className="mb-8">
      <details>
        <summary className="cursor-pointer text-lg font-semibold text-zinc-900">Donnez votre avis sur cette formation</summary>
        <p className="mt-2 text-sm text-zinc-600">
          Facultatif, environ deux minutes. Vos réponses servent à améliorer la formation : le formateur voit des résultats d&apos;ensemble et vos
          commentaires sans votre nom.
        </p>
        <form action={action} className="mt-5 space-y-6">
          {EVAL_QUESTIONS.map((question, i) => (
            <fieldset key={question}>
              <legend className="text-sm font-medium text-zinc-900">{question}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {RATING_LABELS.map((label, n) => (
                  <label key={label} className="cursor-pointer">
                    <input type="radio" name={`q${i}`} value={n + 1} required className="peer sr-only" />
                    <span
                      title={label}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-300 bg-white text-sm font-medium text-zinc-800 peer-checked:border-[var(--brand)] peer-checked:bg-[var(--brand)] peer-checked:text-[var(--brand-contrast)] peer-focus-visible:ring-2 peer-focus-visible:ring-zinc-900"
                    >
                      {n + 1}
                    </span>
                  </label>
                ))}
                <span className="self-center text-xs text-zinc-500">1 = pas du tout d&apos;accord · 5 = tout à fait d&apos;accord</span>
              </div>
            </fieldset>
          ))}
          <fieldset>
            <legend className="text-sm font-medium text-zinc-900">Je recommanderais cette formation.</legend>
            <div className="mt-2 flex gap-4 text-sm text-zinc-900">
              <label className="flex items-center gap-2"><input type="radio" name="recommend" value="yes" required /> Oui</label>
              <label className="flex items-center gap-2"><input type="radio" name="recommend" value="no" /> Non</label>
            </div>
          </fieldset>
          <label className="block text-sm font-medium text-zinc-900">
            Ce qui vous a le plus aidé <span className="font-normal text-zinc-600">(facultatif)</span>
            <textarea name="helped" rows={2} maxLength={EVAL_TEXT_MAX} className={field} />
          </label>
          <label className="block text-sm font-medium text-zinc-900">
            Ce qui pourrait être amélioré <span className="font-normal text-zinc-600">(facultatif)</span>
            <textarea name="improve" rows={2} maxLength={EVAL_TEXT_MAX} className={field} />
          </label>
          <label className="block text-sm font-medium text-zinc-900">
            Une difficulté ou une réclamation à signaler <span className="font-normal text-zinc-600">(facultatif : ce message est lu avec votre nom, pour qu&apos;on puisse vous répondre)</span>
            <textarea name="issue" rows={2} maxLength={EVAL_TEXT_MAX} className={field} />
          </label>
          {state.message && <p role="alert" className="text-sm text-red-700">{state.message}</p>}
          <button type="submit" disabled={pending} className="rounded-lg bg-[var(--brand)] px-5 py-2.5 font-medium text-[var(--brand-contrast)] disabled:opacity-60">
            {pending ? "Envoi…" : "Envoyer mon avis"}
          </button>
        </form>
      </details>
    </Card>
  );
}
