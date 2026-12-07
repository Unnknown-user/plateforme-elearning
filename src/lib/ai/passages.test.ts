// @vitest-environment node
import { PDFDocument, StandardFonts } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { extractPdfPages } from "./extract-pdf";
import { splitText, toPassages } from "./passages";

describe("découpage en passages", () => {
  it("respecte la taille maximale sans perdre de mots", () => {
    const text = Array.from({ length: 200 }, (_, i) => `Phrase numéro ${i}.`).join(" ");
    const passages = splitText(text, 300);
    expect(passages.every((p) => p.length <= 300)).toBe(true);
    expect(passages.join(" ")).toBe(text);
  });

  it("gère un texte vide et un très long mot", () => {
    expect(splitText("   ")).toEqual([]);
    expect(splitText("a".repeat(2500), 1000).map((p) => p.length)).toEqual([1000, 1000, 500]);
  });

  it("garde le numéro de page des PDF", () => {
    expect(toPassages(["un", "deux"], true)).toEqual([{ content: "un", page: 1 }, { content: "deux", page: 2 }]);
    expect(toPassages(["un"], false)).toEqual([{ content: "un", page: null }]);
  });
});

describe("lecture des PDF", () => {
  it("extrait le texte page par page, et signale un fichier illisible", async () => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    for (const line of ["Congés pour événements familiaux", "Horaires du personnel"]) {
      doc.addPage().drawText(line, { x: 50, y: 700, size: 14, font });
    }
    const pages = await extractPdfPages(await doc.save());
    expect(pages).toHaveLength(2);
    expect(pages![0]).toContain("événements familiaux");
    expect(await extractPdfPages(new TextEncoder().encode("pas un pdf"))).toBeNull();
  });
});
