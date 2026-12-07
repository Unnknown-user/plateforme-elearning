"use client";

import { useState, type FormEvent } from "react";
import { FileText, Loader2, Search } from "lucide-react";
import { highlight } from "@/lib/highlight";
import { searchDocuments, type SearchResult } from "./actions";

/** Recherche sans IA : on affiche les passages trouvés, le salarié les lit lui-même. Gratuite. */
export function DocumentSearch() {
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState("");
  const [result, setResult] = useState<SearchResult | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!query.trim() || pending) return;
    setPending(true);
    try {
      setResult(await searchDocuments(query));
      setSearched(query);
    } catch {
      setResult({ ok: false, error: "La recherche a échoué. Réessayez." });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxLength={200}
          aria-label="Mots à chercher"
          placeholder="Ex. : mariage, congés, évacuation…"
          className="min-w-0 flex-1 rounded-xl border border-zinc-400 bg-white p-3 text-sm text-zinc-900"
        />
        <button type="submit" disabled={pending || !query.trim()} className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-4 text-sm font-medium text-[var(--brand-contrast)] disabled:opacity-50">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Search className="h-4 w-4" aria-hidden />} Chercher
        </button>
      </form>

      <div aria-live="polite">
        {result && !result.ok && <p className="text-sm text-red-700">{result.error}</p>}
        {result?.ok && result.passages.length === 0 && (
          <p className="text-sm text-zinc-600">Rien trouvé. Essayez un autre mot, ou contactez le service RH.</p>
        )}
        {result?.ok && result.passages.length > 0 && (
          <ul className="space-y-3">
            {result.passages.map((passage, i) => (
              <li key={i} className="rounded-xl border border-zinc-200 p-4">
                <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-zinc-900">
                  <FileText className="h-4 w-4 text-zinc-500" aria-hidden /> {passage.source}
                </p>
                <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-700">
                  {highlight(passage.content, searched).map((part, j) =>
                    part.match ? (
                      <mark key={j} className="rounded bg-amber-200 px-0.5 text-zinc-900">
                        {part.text}
                      </mark>
                    ) : (
                      part.text
                    ),
                  )}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
