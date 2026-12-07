import { describe, expect, it } from "vitest";
import { highlight } from "./highlight";

const marked = (text: string, query: string) => highlight(text, query).filter((p) => p.match).map((p) => p.text);

describe("surlignage des mots recherchés", () => {
  it("ignore les accents, les majuscules et le pluriel, sans perdre de texte", () => {
    const text = "Un congé de quatre jours pour le Mariage du salarié.";
    expect(marked(text, "congés mariage")).toEqual(["congé", "Mariage"]);
    expect(highlight(text, "congés").map((p) => p.text).join("")).toBe(text);
  });

  it("ne surligne pas les petits mots", () => {
    expect(marked("Les règles pour les salariés", "les pour de")).toEqual([]);
  });
});
