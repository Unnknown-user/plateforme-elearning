"use client";

import { useState } from "react";
import { Check, ShieldCheck, TrendingUp, UserPlus, type LucideIcon } from "lucide-react";

const CASES: { id: string; icon: LucideIcon; tab: string; title: string; text: string; points: string[] }[] = [
  {
    id: "onboarding",
    icon: UserPlus,
    tab: "Intégration",
    title: "Un nouvel arrivant opérationnel plus sereinement",
    text: "Préparez une fois le parcours d'accueil, puis inscrivez chaque nouvelle recrue en quelques clics.",
    points: ["Invitation par un simple lien", "Groupes pour inscrire une promotion entière", "Progression visible dès le premier jour"],
  },
  {
    id: "compliance",
    icon: ShieldCheck,
    tab: "Formations obligatoires",
    title: "Sécurité, conformité : gardez la preuve",
    text: "Quiz avec seuil de réussite, attestation et exports : les éléments sont rassemblés au même endroit.",
    points: ["Liste des personnes à relancer", "Résultats tentative par tentative", "Attestation PDF au nom de votre organisation"],
  },
  {
    id: "skills",
    icon: TrendingUp,
    tab: "Montée en compétences",
    title: "Transmettez les savoir-faire de vos équipes",
    text: "Vos experts construisent leurs modules avec des textes, des vidéos et des documents, sans compétence technique.",
    points: ["Aperçu de ce que voit l'apprenant", "Parcours à dupliquer et adapter", "Suivi par parcours et par personne"],
  },
];

export function UseCases() {
  const [active, setActive] = useState(CASES[0]!.id);
  const current = CASES.find((c) => c.id === active) ?? CASES[0]!;
  const Icon = current.icon;

  return (
    <div>
      <div role="tablist" aria-label="Cas d'usage" className="flex flex-wrap justify-center gap-2">
        {CASES.map((c) => (
          <button
            key={c.id}
            role="tab"
            type="button"
            aria-selected={active === c.id}
            onClick={() => setActive(c.id)}
            className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${
              active === c.id ? "bg-zinc-900 text-white shadow-md" : "bg-white text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-100"
            }`}
          >
            {c.tab}
          </button>
        ))}
      </div>
      <div key={current.id} role="tabpanel" className="fade-up mt-8 grid items-center gap-8 rounded-3xl bg-white p-8 shadow-sm ring-1 ring-zinc-200 md:grid-cols-2 md:p-12">
        <div>
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
            <Icon className="h-7 w-7" aria-hidden />
          </span>
          <h3 className="mt-5 text-2xl font-semibold tracking-tight">{current.title}</h3>
          <p className="mt-3 leading-relaxed text-zinc-600">{current.text}</p>
        </div>
        <ul className="space-y-3">
          {current.points.map((point) => (
            <li key={point} className="flex items-center gap-3 rounded-2xl bg-zinc-50 p-4 text-sm font-medium">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <Check className="h-4 w-4" aria-hidden />
              </span>
              {point}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
