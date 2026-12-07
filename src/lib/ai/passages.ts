// Découpage d'un document en passages (logique pure, testée dans passages.test.ts).

export const PASSAGE_MAX = 1200;
export const MAX_PASSAGES_PER_DOCUMENT = 1500;

export type Passage = { content: string; page: number | null };

/** Coupe de préférence entre deux paragraphes, sinon entre deux phrases, sinon entre deux mots. */
export function splitText(text: string, max = PASSAGE_MAX): string[] {
  const passages: string[] = [];
  let rest = text.replace(/\r/g, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  while (rest.length > max) {
    const window = rest.slice(0, max);
    const cut =
      [window.lastIndexOf("\n\n"), window.lastIndexOf(". ") + 1, window.lastIndexOf("\n"), window.lastIndexOf(" ")].find((i) => i > max / 2) ?? max;
    passages.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) passages.push(rest);
  return passages;
}

/** pages : le texte de chaque page d'un PDF ; pour un texte collé, passer { pages: [texte], numbered: false }. */
export function toPassages(pages: string[], numbered: boolean): Passage[] {
  return pages.flatMap((text, i) => splitText(text).map((content) => ({ content, page: numbered ? i + 1 : null })));
}
