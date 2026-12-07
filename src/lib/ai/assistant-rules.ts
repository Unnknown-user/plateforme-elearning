// Règles de l'assistant interne (logique pure, testée dans assistant-rules.test.ts).

export const QUESTION_MAX = 1000;
export const HISTORY_TURNS = 6;
export const MAX_DOCUMENTS = 20;
export const MAX_PDF_DOCUMENTS = 5;
// 5 PDF de 4 Mo restent sous la taille maximale d'une demande à l'API (32 Mo, encodage compris).
export const MAX_PDF_BYTES = 4 * 1024 * 1024;
export const MAX_TEXT_CHARS = 300_000;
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

type CourseSource = { title: string; modules: { title: string; contents: { title: string; body: string | null }[] }[] };

/** Un document par formation : seuls les textes (jamais les quiz ni leurs réponses). */
export function courseToText(course: CourseSource): string {
  return course.modules
    .flatMap((m) => m.contents.filter((c) => c.body).map((c) => `${m.title} – ${c.title}\n${c.body}`))
    .join("\n\n");
}
