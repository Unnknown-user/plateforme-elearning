import type { ReactNode } from "react";

export type DonutSegment = { label: string; value: number; color: string };

/** Couleurs communes aux graphiques : le même état a toujours la même couleur. */
export const DONUT_COLORS = {
  completed: "#059669",
  inProgress: "#4f46e5",
  notStarted: "#d4d4d8",
  overdue: "#dc2626",
  soon: "#d97706",
  onTime: "#059669",
} as const;

/** Part de chaque segment, en pourcentage du total (0 si le total est nul). */
export function donutShares(values: readonly number[]): number[] {
  const total = values.reduce((sum, v) => sum + v, 0);
  return values.map((v) => (total > 0 ? (v / total) * 100 : 0));
}

/**
 * Anneau en SVG, sans bibliothèque. Le sens se lit aussi sans les couleurs :
 * le total est au centre et la légende affiche les nombres (accessibilité).
 */
export function DonutChart({
  segments,
  center,
  size = 140,
  thickness = 5,
  label,
}: {
  segments: DonutSegment[];
  center?: ReactNode;
  size?: number;
  thickness?: number;
  /** Description lue par les lecteurs d'écran. */
  label: string;
}) {
  const radius = 18 - thickness / 2;
  const circumference = 2 * Math.PI * radius;
  const shares = donutShares(segments.map((s) => s.value));
  // Début de chaque segment = somme des longueurs précédentes (calculé sans variable modifiée pendant le rendu).
  const lengths = shares.map((share) => (share / 100) * circumference);
  const starts = lengths.map((_, i) => lengths.slice(0, i).reduce((sum, l) => sum + l, 0));

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 36 36" role="img" aria-label={label} className="h-full w-full -rotate-90">
        <circle cx="18" cy="18" r={radius} fill="none" stroke="#f4f4f5" strokeWidth={thickness} />
        {segments.map((segment, i) =>
          lengths[i]! > 0 ? (
            <circle
              key={segment.label}
              cx="18"
              cy="18"
              r={radius}
              fill="none"
              stroke={segment.color}
              strokeWidth={thickness}
              strokeDasharray={`${lengths[i]} ${circumference - lengths[i]!}`}
              strokeDashoffset={-starts[i]!}
            />
          ) : null,
        )}
      </svg>
      {center && <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{center}</div>}
    </div>
  );
}

/** Légende : pastille de couleur, libellé et nombre. */
export function DonutLegend({ segments }: { segments: DonutSegment[] }) {
  return (
    <ul className="space-y-2 text-sm">
      {segments.map((s) => (
        <li key={s.label} className="flex items-center gap-2.5">
          <span aria-hidden className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
          <span className="text-zinc-700">{s.label}</span>
          <span className="ml-auto pl-4 font-semibold text-zinc-900">{s.value}</span>
        </li>
      ))}
    </ul>
  );
}
