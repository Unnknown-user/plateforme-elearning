"use client";

import { useState } from "react";
import { BookOpen, House, Users } from "lucide-react";
import { contrastColor, initials } from "@/lib/branding";

const COLORS = [
  { value: "#1d4ed8", label: "Bleu" },
  { value: "#047857", label: "Vert" },
  { value: "#b45309", label: "Ambre" },
  { value: "#7c3aed", label: "Violet" },
  { value: "#be123c", label: "Framboise" },
];

/** Démonstration interactive de la marque blanche : le visiteur voit la plateforme prendre ses couleurs. */
export function BrandPlayground() {
  const [color, setColor] = useState(COLORS[0]!.value);
  const [name, setName] = useState("Votre entreprise");
  const shown = name.trim() || "Votre entreprise";
  const onColor = { backgroundColor: color, color: contrastColor(color) };

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[20rem_1fr]">
      <div className="space-y-6">
        <label className="block text-sm font-medium text-zinc-900">
          Le nom de votre organisation
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={30}
            className="mt-2 w-full rounded-xl border border-zinc-300 bg-white p-3 text-zinc-900"
          />
        </label>
        <fieldset>
          <legend className="text-sm font-medium text-zinc-900">Votre couleur</legend>
          <div className="mt-3 flex gap-3">
            {COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setColor(c.value)}
                aria-label={c.label}
                aria-pressed={color === c.value}
                style={{ backgroundColor: c.value }}
                className={`h-10 w-10 rounded-full transition ${color === c.value ? "scale-110 ring-2 ring-zinc-900 ring-offset-2" : "hover:scale-105"}`}
              />
            ))}
          </div>
        </fieldset>
        <p className="text-sm text-zinc-600">Dans la plateforme, vous ajoutez aussi votre logo.</p>
      </div>

      <div aria-hidden className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl">
        <div className="flex min-h-72">
          <div className="w-44 shrink-0 border-r border-zinc-100 p-4">
            <div className="mb-5 flex items-center gap-2">
              <span style={onColor} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold transition-colors duration-500">
                {initials(shown)}
              </span>
              <span className="truncate text-xs font-semibold text-zinc-900">{shown}</span>
            </div>
            {[{ Icon: House, label: "Accueil" }, { Icon: BookOpen, label: "Parcours" }, { Icon: Users, label: "Équipe" }].map(({ Icon, label }, i) => (
              <div
                key={label}
                style={i === 0 ? { backgroundColor: `color-mix(in srgb, ${color} 14%, white)` } : undefined}
                className={`mb-1 flex items-center gap-2 rounded-lg px-3 py-2 text-xs transition-colors duration-500 ${i === 0 ? "font-semibold text-zinc-900" : "text-zinc-500"}`}
              >
                <Icon className="h-4 w-4" /> {label}
              </div>
            ))}
          </div>
          <div className="flex-1 space-y-4 bg-zinc-50 p-5">
            <div style={{ background: `linear-gradient(135deg, ${color}, color-mix(in srgb, ${color} 55%, #312e81))` }} className="rounded-xl p-5 text-white">
              <p className="text-xs text-white/80">Reprendre ma formation</p>
              <p className="mt-1 font-semibold">Bienvenue chez {shown}</p>
              <div className="mt-3 h-2 w-3/4 rounded-full bg-white/30">
                <div className="grow-bar h-full w-2/3 rounded-full bg-white" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {["Sécurité", "Accueil", "Management"].map((title) => (
                <div key={title} className="rounded-xl border border-zinc-200 bg-white p-3">
                  <span style={{ backgroundColor: color }} className="mb-2 block h-1.5 w-8 rounded-full transition-colors duration-500" />
                  <p className="truncate text-xs font-medium text-zinc-900">{title}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
