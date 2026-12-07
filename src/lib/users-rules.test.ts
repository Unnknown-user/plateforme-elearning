import { describe, expect, it } from "vitest";
import { buildInviteLink, parseInviteFragment, validateNewUser, validatePassword } from "./users-rules";

describe("nouvel utilisateur", () => {
  const base = { firstName: " Anne ", lastName: " Le   Gall ", email: " Anne.LeGall@Exemple.test ", role: "learner" };

  it("nettoie les espaces et met l'e-mail en minuscules", () => {
    expect(validateNewUser(base)).toEqual({
      ok: true,
      value: { firstName: "Anne", lastName: "Le Gall", email: "anne.legall@exemple.test", role: "learner" },
    });
  });

  it("refuse un champ vide, un e-mail invalide et tout autre rôle (dont administrateur)", () => {
    expect(validateNewUser({ ...base, firstName: " " }).ok).toBe(false);
    expect(validateNewUser({ ...base, lastName: "" }).ok).toBe(false);
    expect(validateNewUser({ ...base, email: "anne@exemple" }).ok).toBe(false);
    expect(validateNewUser({ ...base, role: "admin" }).ok).toBe(false);
    expect(validateNewUser({ ...base, role: "superadmin" }).ok).toBe(false);
  });
});

describe("mot de passe choisi par la personne invitée", () => {
  it("exige 10 caractères, une lettre, un chiffre et une confirmation identique", () => {
    expect(validatePassword("formation2026", "formation2026").ok).toBe(true);
    expect(validatePassword("court1", "court1").ok).toBe(false);
    expect(validatePassword("sanschiffres", "sanschiffres").ok).toBe(false);
    expect(validatePassword("1234567890", "1234567890").ok).toBe(false);
    expect(validatePassword("formation2026", "formation2027").ok).toBe(false);
    expect(validatePassword("a1".repeat(40), "a1".repeat(40)).ok).toBe(false);
  });
});

describe("lien d'invitation", () => {
  const token = "pkce_0123456789abcdef0123456789abcdef";

  it("place le jeton après # et se relit à l'identique", () => {
    const link = buildInviteLink("http://localhost:3000/", token, "invite");
    expect(link.startsWith("http://localhost:3000/invitation#")).toBe(true);
    expect(parseInviteFragment(new URL(link).hash)).toEqual({ token, type: "invite" });
  });

  it("refuse un lien incomplet ou d'un type inconnu", () => {
    expect(parseInviteFragment("")).toBeNull();
    expect(parseInviteFragment("#token=abc&type=invite")).toBeNull();
    expect(parseInviteFragment(`#token=${token}&type=signup`)).toBeNull();
  });
});
