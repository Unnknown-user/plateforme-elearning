// Surligne dans un passage les mots recherchés (logique pure, testée dans highlight.test.ts).
import { normalizeName } from "@/lib/learner-search";

export type Part = { text: string; match: boolean };

const IGNORED = new Set(["les", "des", "une", "est", "pour", "dans", "avec", "sur", "mon", "mes", "que", "qui", "pas", "par", "aux", "ses"]);

/** Racine approximative : sans accents, sans marque du pluriel (« congés » retrouve « congé »). */
const stem = (word: string) => normalizeName(word).replace(/[sx]$/, "");

export function highlight(text: string, query: string): Part[] {
  const wanted = query
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length >= 3 && !IGNORED.has(normalizeName(w)))
    .map(stem);
  return text
    .split(/([\p{L}\p{N}]+)/u)
    .filter(Boolean)
    .map((part) => ({ text: part, match: /^[\p{L}\p{N}]+$/u.test(part) && wanted.some((w) => stem(part).startsWith(w)) }));
}
