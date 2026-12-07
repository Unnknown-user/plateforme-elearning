// Règles de l'assistant interne (logique pure, testée dans assistant-rules.test.ts).

export const QUESTION_MAX = 1000;
export const HISTORY_TURNS = 6;
export const PASSAGES_PER_QUESTION = 10;
export const MAX_DOCUMENTS = 50;
export const QUESTIONS_PER_HOUR = 20;

export type Turn = { role: "user" | "assistant"; text: string };

/** Ne garde que les derniers échanges, bien formés, en commençant par une question. */
export function trimHistory(history: unknown): Turn[] {
  if (!Array.isArray(history)) return [];
  const turns = history
    .filter((t): t is Turn => (t?.role === "user" || t?.role === "assistant") && typeof t.text === "string" && t.text.trim() !== "")
    .map((t) => ({ role: t.role, text: t.text.slice(0, 4000) }))
    .slice(-HISTORY_TURNS);
  while (turns.length && turns[0]!.role !== "user") turns.shift();
  return turns;
}

/**
 * Limite le nombre de questions par personne : chaque réponse est facturée à l'entreprise.
 * ⚠️ En mémoire du serveur (remise à zéro au redémarrage) : à remplacer par un compteur en base.
 */
export function createRateLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (key: string, now: number): boolean => {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= limit) {
      hits.set(key, recent);
      return false;
    }
    hits.set(key, [...recent, now]);
    return true;
  };
}

/** Regroupe les passages trouvés par document, pour que l'assistant cite le bon nom. */
export function groupBySource(passages: { source: string; content: string }[]): { title: string; text: string }[] {
  const groups = new Map<string, string[]>();
  for (const { source, content } of passages) groups.set(source, [...(groups.get(source) ?? []), content]);
  return [...groups].map(([title, contents]) => ({ title, text: contents.join("\n\n[…]\n\n") }));
}
