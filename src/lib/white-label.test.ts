import { describe, expect, it } from "vitest";
import { validateSlug, validateWelcome } from "./white-label-rules";

describe("identifiant de l'adresse de connexion", () => {
  it("accepte minuscules, chiffres et tirets, et passe en minuscules", () => {
    expect(validateSlug(" Institut-Horizon ")).toEqual({ ok: true, value: "institut-horizon" });
    expect(validateSlug("abc123")).toEqual({ ok: true, value: "abc123" });
  });
  it("vide = pas d'adresse dédiée", () => {
    expect(validateSlug("  ")).toEqual({ ok: true, value: null });
  });
  it("refuse les accents, espaces, tirets en bord et longueurs hors limites", () => {
    for (const bad of ["école", "mon organisme", "-abc", "abc-", "a--b", "ab", "x".repeat(41), "a/b"]) {
      expect(validateSlug(bad).ok, bad).toBe(false);
    }
  });
});

describe("message d'accueil", () => {
  it("vide = aucun message", () => {
    expect(validateWelcome({ title: " ", text: "" })).toEqual({ ok: true, value: { title: null, text: null } });
  });
  it("limite le titre et le texte", () => {
    expect(validateWelcome({ title: "x".repeat(81), text: "" }).ok).toBe(false);
    expect(validateWelcome({ title: "", text: "x".repeat(401) }).ok).toBe(false);
    expect(validateWelcome({ title: "Bienvenue", text: "Bonne formation" }).ok).toBe(true);
  });
});
