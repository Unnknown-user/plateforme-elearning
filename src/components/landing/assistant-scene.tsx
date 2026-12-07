"use client";

import { FileText, Sparkles } from "lucide-react";
import { useLoop } from "./use-loop";

const show = (visible: boolean) => `transition duration-500 ${visible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`;

/** Illustration animée de l'assistant interne (exemple fictif). */
export function AssistantScene() {
  const step = useLoop(7, 1200);

  return (
    <div aria-hidden className="rounded-3xl border border-zinc-200 bg-white p-6 text-sm shadow-xl">
      <p className="flex items-center gap-2 font-semibold text-zinc-900">
        <Sparkles className="h-5 w-5 text-violet-600" /> Assistant de votre entreprise
      </p>
      <div className="mt-5 min-h-64 space-y-3">
        <div className={`ml-auto w-fit max-w-[85%] rounded-2xl bg-blue-700 px-4 py-3 text-white ${show(step >= 1)}`}>
          J&apos;ai droit à combien de jours pour mon mariage ?
        </div>
        <div className={`w-fit max-w-[90%] rounded-2xl bg-zinc-100 px-4 py-3 text-zinc-900 ${show(step >= 2)}`}>
          {step === 2 ? (
            <span className="typing">
              <i />
              <i />
              <i />
            </span>
          ) : (
            <>
              D&apos;après vos règles internes, <strong>4 jours</strong>, sur justificatif. Prévenez votre responsable à l&apos;avance.
              <span className="mt-3 flex w-fit items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs text-zinc-700">
                <FileText className="h-3 w-3" /> Convention collective, page 14
              </span>
            </>
          )}
        </div>
        <div className={`ml-auto w-fit max-w-[85%] rounded-2xl bg-blue-700 px-4 py-3 text-white ${show(step >= 4)}`}>Et mon solde de congés ?</div>
        <div className={`w-fit max-w-[90%] rounded-2xl bg-zinc-100 px-4 py-3 text-zinc-900 ${show(step >= 5)}`}>
          Je n&apos;ai pas accès aux dossiers personnels : demandez au service RH.
        </div>
      </div>
    </div>
  );
}
