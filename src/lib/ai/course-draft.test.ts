import { describe, expect, it } from "vitest";
import { estimateCostUsd, parseCourseDraft } from "./course-draft";

const good = {
  title: "Accueil sécurité",
  description: "Les consignes.",
  objectives: ["Identifier les sorties"],
  durationMinutes: 20,
  modules: [{ title: "Évacuer", contents: [{ title: "Consignes", body: "Suivre le balisage." }] }],
  quiz: {
    title: "Quiz",
    questions: [
      { type: "single", prompt: "Où aller ?", explanation: "", choices: [{ label: "Dehors", correct: true }, { label: "Ascenseur", correct: false }] },
      { type: "true_false", prompt: "On prend l'ascenseur.", explanation: "", choices: [{ label: "Vrai", correct: false }, { label: "Faux", correct: true }] },
      { type: "single", prompt: "Deux bonnes réponses", explanation: "", choices: [{ label: "A", correct: true }, { label: "B", correct: true }] },
    ],
  },
};

describe("contrôle de la réponse de l'IA", () => {
  it("garde le parcours et écarte les questions incohérentes", () => {
    const r = parseCourseDraft(good);
    expect(r.ok && r.value.modules).toHaveLength(1);
    expect(r.ok && r.value.quiz?.questions.map((q) => q.type)).toEqual(["single", "true_false"]);
    expect(r.ok && r.value.quiz?.questions[1]!.choices[1]).toEqual({ label: "Faux", isCorrect: true });
  });

  it("refuse une réponse sans titre ou sans contenu, et tout ce qui n'est pas un objet", () => {
    expect(parseCourseDraft({ ...good, title: "" }).ok).toBe(false);
    expect(parseCourseDraft({ ...good, modules: [{ title: "Vide", contents: [] }] }).ok).toBe(false);
    expect(parseCourseDraft("texte").ok).toBe(false);
    expect(parseCourseDraft(null).ok).toBe(false);
  });

  it("borne les tailles et la durée", () => {
    const r = parseCourseDraft({ ...good, title: "x".repeat(500), durationMinutes: -3, modules: Array(20).fill(good.modules[0]) });
    expect(r.ok && [r.value.title.length, r.value.durationMinutes, r.value.modules.length]).toEqual([120, 0, 6]);
  });

  it("estime le coût d'une génération", () => {
    expect(estimateCostUsd({ input_tokens: 25_000, output_tokens: 8_000 })).toBeCloseTo(0.26, 2);
  });
});
