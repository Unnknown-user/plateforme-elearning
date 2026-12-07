// Forme attendue du parcours proposé par l'IA, et contrôle de sa réponse avant tout enregistrement.
// Logique pure, testée dans course-draft.test.ts. La réponse d'une IA n'est jamais enregistrée telle quelle.
import { validateQuestion, type QuestionInput } from "@/lib/quiz";
import type { Validation } from "@/lib/content";

const MAX_MODULES = 6;
const MAX_CONTENTS = 4;
const MAX_QUESTIONS = 8;

export type CourseDraft = {
  title: string;
  description: string;
  objectives: string[];
  durationMinutes: number;
  modules: { title: string; contents: { title: string; body: string }[] }[];
  quiz: { title: string; questions: QuestionInput[] } | null;
};

const text = { type: "string" } as const;
const object = (properties: Record<string, unknown>) => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});
const list = (items: unknown) => ({ type: "array", items });

export const COURSE_SCHEMA = object({
  title: text,
  description: text,
  objectives: list(text),
  durationMinutes: { type: "integer" },
  modules: list(object({ title: text, contents: list(object({ title: text, body: text })) })),
  quiz: object({
    title: text,
    questions: list(
      object({
        type: { type: "string", enum: ["single", "multiple", "true_false"] },
        prompt: text,
        explanation: text,
        choices: list(object({ label: text, correct: { type: "boolean" } })),
      }),
    ),
  }),
});

type Json = Record<string, unknown>;
const isObject = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);
const asList = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function parseQuestion(raw: unknown): QuestionInput | null {
  if (!isObject(raw)) return null;
  const choices = asList(raw.choices).filter(isObject).slice(0, 6);
  const isTrueFalse = raw.type === "true_false";
  const trueIsCorrect = choices.some((c) => c.correct === true && clip(c.label, 20).toLowerCase() === "vrai");
  const falseIsCorrect = choices.some((c) => c.correct === true && clip(c.label, 20).toLowerCase() === "faux");
  const result = validateQuestion({
    type: String(raw.type),
    prompt: clip(raw.prompt, 1000),
    explanation: clip(raw.explanation, 1000),
    choices: isTrueFalse ? [] : choices.map((c) => clip(c.label, 300)),
    correct: isTrueFalse
      ? trueIsCorrect !== falseIsCorrect ? [trueIsCorrect ? 0 : 1] : []
      : choices.flatMap((c, i) => (c.correct === true ? [i] : [])),
  });
  return result.ok ? result.value : null;
}

export function parseCourseDraft(raw: unknown): Validation<CourseDraft> {
  const fail = { ok: false as const, error: "L'IA n'a pas produit un parcours exploitable. Réessayez avec un document plus détaillé." };
  if (!isObject(raw)) return fail;

  const modules = asList(raw.modules)
    .filter(isObject)
    .map((m) => ({
      title: clip(m.title, 120),
      contents: asList(m.contents)
        .filter(isObject)
        .map((c) => ({ title: clip(c.title, 120), body: clip(c.body, 20000) }))
        .filter((c) => c.title && c.body)
        .slice(0, MAX_CONTENTS),
    }))
    .filter((m) => m.title && m.contents.length > 0)
    .slice(0, MAX_MODULES);

  const title = clip(raw.title, 120);
  if (!title || modules.length === 0) return fail;

  const quiz = isObject(raw.quiz) ? raw.quiz : {};
  const questions = asList(quiz.questions).map(parseQuestion).filter((q): q is QuestionInput => q !== null).slice(0, MAX_QUESTIONS);
  const minutes = typeof raw.durationMinutes === "number" ? Math.round(raw.durationMinutes) : 0;

  return {
    ok: true,
    value: {
      title,
      description: clip(raw.description, 2000),
      objectives: asList(raw.objectives).map((o) => clip(o, 200)).filter(Boolean).slice(0, 8),
      durationMinutes: Math.min(Math.max(minutes, 0), 100000),
      modules,
      quiz: questions.length > 0 ? { title: clip(quiz.title, 120) || "Quiz", questions } : null,
    },
  };
}

/** Coût approximatif en dollars, d'après le tarif public de Claude Opus 5.5 (4 $ et 20 $ par million de jetons). */
export function estimateCostUsd(usage: { input_tokens: number; output_tokens: number }): number {
  return (usage.input_tokens * 4 + usage.output_tokens * 20) / 1_000_000;
}
