import { describe, expect, it } from "vitest";
import {
  buildInviteLink,
  canChangeAccess,
  coursesToAssign,
  isDeactivated,
  parseInviteFragment,
  validateJobInfo,
  validateNewUser,
  validatePassword,
} from "./users-rules";

describe("désactivation d'un compte", () => {
  const now = new Date("2026-12-08T10:00:00Z");

  it("reconnaît un compte bloqué, pas un compte actif ou dont le blocage est fini", () => {
    expect(isDeactivated({ banned_until: "2126-01-01T00:00:00Z" }, now)).toBe(true);
    expect(isDeactivated({ banned_until: "2026-01-01T00:00:00Z" }, now)).toBe(false);
    expect(isDeactivated({}, now)).toBe(false);
    expect(isDeactivated(null, now)).toBe(false);
  });

  it("ne permet de désactiver ni un administrateur ni soi-même", () => {
    expect(canChangeAccess("moi", { id: "autre", role: "learner" })).toBe(true);
    expect(canChangeAccess("moi", { id: "autre", role: "admin" })).toBe(false);
    expect(canChangeAccess("moi", { id: "moi", role: "trainer" })).toBe(false);
  });
});

describe("parcours attribués à l'invitation", () => {
  const published = [{ id: "a" }, { id: "b" }];

  it("ne garde que des parcours publiés de l'organisme, sans doublon", () => {
    expect(coursesToAssign("learner", ["b", "b", "brouillon-ou-autre-organisme"], published)).toEqual(["b"]);
  });

  it("n'attribue rien à un formateur", () => {
    expect(coursesToAssign("trainer", ["a"], published)).toEqual([]);
  });
});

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

describe("fonction, service et manager", () => {
  const members = [{ id: "m1" }, { id: "m2" }];
  const raw = { jobTitle: "  Chargée  de paie ", department: "RH", managerId: "m1" };

  it("nettoie les textes et accepte un manager de l'organisme", () => {
    expect(validateJobInfo(raw, members)).toEqual({
      ok: true,
      value: { jobTitle: "Chargée de paie", department: "RH", managerId: "m1" },
    });
  });

  it("accepte des champs vides (tout est facultatif)", () => {
    expect(validateJobInfo({ jobTitle: "", department: " ", managerId: "" }, members)).toEqual({
      ok: true,
      value: { jobTitle: null, department: null, managerId: null },
    });
  });

  it("refuse qu'une personne soit son propre manager", () => {
    expect(validateJobInfo({ ...raw, managerId: "m1" }, members, "m1").ok).toBe(false);
    expect(validateJobInfo({ ...raw, managerId: "m1" }, members, "m2").ok).toBe(true);
  });

  it("refuse un manager d'un autre organisme et un texte trop long", () => {
    expect(validateJobInfo({ ...raw, managerId: "autre-organisme" }, members).ok).toBe(false);
    expect(validateJobInfo({ ...raw, jobTitle: "x".repeat(101) }, members).ok).toBe(false);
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
