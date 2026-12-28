// Évaluation à chaud en fin de parcours (migration 0023). Questions fixes, identiques pour tous les organismes.
// ⚠️ À REVOIR AVANT MISE EN VENTE : formulation des questions à valider par Mélissa (indicateur 30 de Qualiopi).

export const EVAL_QUESTIONS = [
  "Les objectifs de la formation étaient clairs dès le départ.",
  "Le contenu correspondait à mes attentes.",
  "Le niveau de difficulté était adapté.",
  "La durée était adaptée.",
  "Les supports (textes, vidéos, documents) étaient de bonne qualité.",
  "Je peux mettre en pratique ce que j'ai appris dans mon travail.",
  "La plateforme était facile à utiliser.",
] as const;

export const RATING_LABELS = ["Pas du tout d'accord", "Plutôt pas d'accord", "Neutre", "Plutôt d'accord", "Tout à fait d'accord"] as const;
export const EVAL_TEXT_MAX = 1000;

export type EvaluationInput = {
  ratings: number[];
  recommend: boolean;
  helped: string;
  improve: string;
  issue: string;
};

type Validation = { ok: true; value: EvaluationInput } | { ok: false; error: string };

/** Contrôle une évaluation saisie : 7 notes de 1 à 5, la recommandation, et des textes libres limités. */
export function validateEvaluation(raw: { ratings: (string | null)[]; recommend: string | null; helped: string; improve: string; issue: string }): Validation {
  const ratings = raw.ratings.map((r) => Number(r));
  if (raw.ratings.length !== EVAL_QUESTIONS.length || ratings.some((r, i) => raw.ratings[i] === null || !Number.isInteger(r) || r < 1 || r > 5)) {
    return { ok: false, error: "Merci de répondre à chacune des sept questions (note de 1 à 5)." };
  }
  if (raw.recommend !== "yes" && raw.recommend !== "no") return { ok: false, error: "Merci d'indiquer si vous recommanderiez cette formation." };
  for (const text of [raw.helped, raw.improve, raw.issue]) {
    if (text.trim().length > EVAL_TEXT_MAX) return { ok: false, error: `Chaque commentaire doit rester sous ${EVAL_TEXT_MAX} caractères.` };
  }
  return { ok: true, value: { ratings, recommend: raw.recommend === "yes", helped: raw.helped.trim(), improve: raw.improve.trim(), issue: raw.issue.trim() } };
}

/** Pourcentage de « oui » à la recommandation (0 si aucune réponse). */
export function recommendRate(yes: number, responses: number): number {
  return responses > 0 ? Math.round((yes / responses) * 100) : 0;
}

export type EvaluationRow = {
  courseId: string;
  createdAt: string;
  ratings: number[];
  recommend: boolean;
  helped: string | null;
  improve: string | null;
  hasIssue: boolean;
};

export type CourseEvaluationSummary = { courseId: string; responses: number; average: number; recommendYes: number; issues: number };

/** Récapitulatif par parcours : nombre de réponses, note moyenne (toutes questions) et recommandations. */
export function summarizeByCourse(rows: EvaluationRow[]): CourseEvaluationSummary[] {
  const byCourse = new Map<string, EvaluationRow[]>();
  for (const row of rows) byCourse.set(row.courseId, [...(byCourse.get(row.courseId) ?? []), row]);
  return [...byCourse.entries()].map(([courseId, list]) => {
    const all = list.flatMap((r) => r.ratings);
    return {
      courseId,
      responses: list.length,
      average: all.length ? Math.round((all.reduce((a, b) => a + b, 0) / all.length) * 10) / 10 : 0,
      recommendYes: list.filter((r) => r.recommend).length,
      issues: list.filter((r) => r.hasIssue).length,
    };
  });
}
