"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { StatCard } from "@/components/course-ui";

type Tone = Parameters<typeof StatCard>[0]["tone"];
export type StatPanel = { id: string; tone: Tone; icon: ReactNode; label: string; value: number | string; panel: ReactNode };

/**
 * Cartes de chiffres cliquables : un clic ouvre le détail juste en dessous, un second clic le referme.
 * Un seul détail est ouvert à la fois.
 */
export function StatPanels({ items }: { items: StatPanel[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const current = items.find((item) => item.id === openId);
  return (
    <>
      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setOpenId(openId === item.id ? null : item.id)}
            aria-expanded={openId === item.id}
            aria-controls="detail-carte"
            title={openId === item.id ? "Masquer le détail" : "Voir le détail"}
            className="relative block h-full w-full rounded-2xl text-left transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
          >
            <StatCard tone={item.tone} icon={item.icon} label={item.label} value={item.value} />
            <ChevronDown aria-hidden className={`absolute bottom-3 right-4 h-5 w-5 text-white/90 transition ${openId === item.id ? "rotate-180" : ""}`} />
          </button>
        ))}
      </div>
      {current && (
        <div id="detail-carte" className="mb-8">
          {current.panel}
        </div>
      )}
    </>
  );
}
