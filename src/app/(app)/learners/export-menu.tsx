import { ChevronDown, Download } from "lucide-react";

const item = "block px-4 py-2.5 text-sm text-zinc-900 hover:bg-zinc-100";

/** Un seul bouton pour les deux fichiers du suivi (menu natif, utilisable au clavier). */
export function ExportMenu() {
  return (
    <details className="relative">
      <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2.5 text-sm font-medium text-[var(--brand-contrast)] hover:opacity-90 [&::-webkit-details-marker]:hidden">
        <Download className="h-4 w-4" aria-hidden /> Exporter <ChevronDown className="h-4 w-4" aria-hidden />
      </summary>
      <div className="absolute right-0 z-10 mt-2 w-64 overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-lg">
        <a href="/api/exports/progress" className={item}>Suivi de progression (CSV)</a>
        <a href="/api/exports/quiz-results" className={item}>Résultats aux quiz (CSV)</a>
      </div>
    </details>
  );
}
