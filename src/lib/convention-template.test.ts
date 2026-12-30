import { describe, expect, it } from "vitest";
import { conventionTemplate, escapeRtf } from "./convention-template";

describe("trame de convention", () => {
  it("échappe les accents et les caractères de commande RTF", () => {
    expect(escapeRtf("é{a}\\")).toBe("\\u233?\\{a\\}\\\\");
  });
  it("reprend l'organisme, laisse le reste à compléter et reste en ASCII", () => {
    const rtf = conventionTemplate({ name: "Institut Horizon", activityNumber: "11 75 00000 75" });
    expect(rtf.startsWith("{\\rtf1")).toBe(true);
    expect(rtf).toContain("Institut Horizon");
    expect(rtf).toContain("11 75 00000 75");
    expect(rtf).toContain("........");
    expect([...rtf].every((c) => c.charCodeAt(0) < 128)).toBe(true);
  });
});
