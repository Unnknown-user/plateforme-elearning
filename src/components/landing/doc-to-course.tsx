"use client";

import { CheckCircle2, FileText, ListChecks, Sparkles } from "lucide-react";
import { useLoop } from "./use-loop";

const MODULES = ["Accueillir le client", "Encaisser sans erreur", "Gérer une réclamation"];
const show = (visible: boolean) => `transition duration-700 ${visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`;

/** Illustration animée : une procédure devient une formation avec son quiz. */
export function DocToCourse() {
  // 0 : le document · 1 : l'IA travaille · 2 à 4 : les modules · 5 et 6 : le quiz, prêt à valider
  const step = useLoop(8, 1100);

  return (
    <div aria-hidden className="grid items-stretch gap-4 text-left text-zinc-900 md:grid-cols-[15rem_4rem_1fr]">
      <div className="rounded-2xl bg-white p-5 shadow-2xl">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <FileText className="h-5 w-5 text-rose-600" /> Procédure caisse.pdf
        </div>
        <div className="mt-4 space-y-2">
          {[92, 100, 76, 88, 96, 64, 100, 82, 58].map((width, i) => (
            <div key={i} style={{ width: `${width}%` }} className={`h-2 rounded-full transition-colors duration-500 ${step === 1 ? "bg-violet-300" : "bg-zinc-200"}`} />
          ))}
        </div>
        <p className="mt-4 text-xs text-zinc-500">Votre document, tel quel.</p>
      </div>

      <div className="flex items-center justify-center">
        <span className={`flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-violet-500 text-white shadow-lg ${step >= 1 && step < 5 ? "pulse-ring" : ""}`}>
          <Sparkles className="h-6 w-6" />
        </span>
      </div>

      <div className="rounded-2xl bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-3">
          <p className="font-semibold">Formation : tenir la caisse</p>
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">Brouillon à valider</span>
        </div>
        <ul className="mt-4 space-y-2">
          {MODULES.map((title, i) => (
            <li key={title} className={`flex items-center gap-3 rounded-xl border border-zinc-200 p-3 text-sm ${show(step >= i + 2)}`}>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-semibold text-white">{i + 1}</span>
              {title}
            </li>
          ))}
          <li className={`flex items-center gap-3 rounded-xl border border-violet-200 bg-violet-50 p-3 text-sm font-medium ${show(step >= 5)}`}>
            <ListChecks className="h-7 w-7 text-violet-700" /> Quiz de 5 questions, avec les corrections
          </li>
        </ul>
        <div className={`mt-4 inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white ${show(step >= 6)}`}>
          <CheckCircle2 className="h-4 w-4" /> Je valide et je publie
        </div>
      </div>
    </div>
  );
}
