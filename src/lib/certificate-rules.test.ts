import { describe, expect, it } from "vitest";
import { validateCertificate, validateSignature } from "./certificate-rules";

describe("modèle d'attestation", () => {
  it("vide = modèle par défaut, pied de page sur une ligne", () => {
    expect(validateCertificate({ title: " ", intro: "", footer: "1 rue X\n75000 Paris" })).toEqual({
      ok: true, value: { title: null, intro: null, footer: "1 rue X 75000 Paris" },
    });
  });
  it("limite les longueurs", () => {
    expect(validateCertificate({ title: "x".repeat(81), intro: "", footer: "" }).ok).toBe(false);
    expect(validateCertificate({ title: "", intro: "x".repeat(201), footer: "" }).ok).toBe(false);
    expect(validateCertificate({ title: "", intro: "", footer: "x".repeat(301) }).ok).toBe(false);
  });
  it("n'accepte que PNG et JPEG de moins de 1 Mo pour la signature", () => {
    expect(validateSignature({ type: "image/png", size: 1000 })).toBeNull();
    expect(validateSignature({ type: "image/webp", size: 1000 })).not.toBeNull();
    expect(validateSignature({ type: "image/jpeg", size: 2_000_000 })).not.toBeNull();
  });
});
