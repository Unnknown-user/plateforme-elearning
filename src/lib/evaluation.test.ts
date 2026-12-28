import { describe, expect, it } from "vitest";
import { EVAL_QUESTIONS, recommendRate, validateEvaluation } from "./evaluation";

const base = { ratings: ["5", "4", "3", "4", "5", "4", "3"], recommend: "yes", helped: "", improve: "", issue: "" };

describe("évaluation à chaud", () => {
  it("a sept questions fixes", () => expect(EVAL_QUESTIONS).toHaveLength(7));
  it("accepte une évaluation complète et nettoie les textes", () => {
    const r = validateEvaluation({ ...base, helped: "  Les exemples  " });
    expect(r).toEqual({ ok: true, value: { ratings: [5, 4, 3, 4, 5, 4, 3], recommend: true, helped: "Les exemples", improve: "", issue: "" } });
  });
  it("refuse une note manquante, hors limites ou décimale", () => {
    for (const ratings of [["5", "4", "3", "4", "5", "4", null], ["0", "4", "3", "4", "5", "4", "3"], ["6", "4", "3", "4", "5", "4", "3"], ["2.5", "4", "3", "4", "5", "4", "3"], ["5", "4"]]) {
      expect(validateEvaluation({ ...base, ratings }).ok, JSON.stringify(ratings)).toBe(false);
    }
  });
  it("exige la recommandation et limite les commentaires", () => {
    expect(validateEvaluation({ ...base, recommend: null }).ok).toBe(false);
    expect(validateEvaluation({ ...base, issue: "x".repeat(1001) }).ok).toBe(false);
    expect(validateEvaluation({ ...base, recommend: "no" }).ok).toBe(true);
  });
  it("calcule le taux de recommandation", () => {
    expect(recommendRate(3, 4)).toBe(75);
    expect(recommendRate(0, 0)).toBe(0);
  });
});

import { summarizeByCourse, type EvaluationRow } from "./evaluation";

describe("récapitulatif par parcours", () => {
  const row = (courseId: string, rating: number, recommend: boolean, hasIssue = false): EvaluationRow => ({
    courseId, createdAt: "2026-12-01T10:00:00Z", ratings: Array(7).fill(rating), recommend, helped: null, improve: null, hasIssue,
  });
  it("regroupe, moyenne et compte", () => {
    const [a, b] = summarizeByCourse([row("a", 5, true), row("a", 3, false, true), row("b", 4, true)]);
    expect(a).toEqual({ courseId: "a", responses: 2, average: 4, recommendYes: 1, issues: 1 });
    expect(b).toEqual({ courseId: "b", responses: 1, average: 4, recommendYes: 1, issues: 0 });
  });
  it("ne renvoie rien sans réponse", () => expect(summarizeByCourse([])).toEqual([]));
});
