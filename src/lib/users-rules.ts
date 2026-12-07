// Règles de création des comptes et des liens d'invitation. Logique pure, testée dans users-rules.test.ts.
import type { Validation } from "@/lib/content";

/** L'administrateur invite des formateurs et des apprenants (pas d'autres administrateurs). */
export const INVITABLE_ROLES = ["trainer", "learner"] as const;
export type InvitableRole = (typeof INVITABLE_ROLES)[number];

export const PASSWORD_MIN = 10;
export const PASSWORD_MAX = 72; // limite du chiffrement utilisé par le service d'authentification

export type NewUser = { firstName: string; lastName: string; email: string; role: InvitableRole };

const clean = (value: string) => value.trim().replace(/\s+/g, " ");

export function validateNewUser(raw: { firstName: string; lastName: string; email: string; role: string }): Validation<NewUser> {
  const firstName = clean(raw.firstName);
  const lastName = clean(raw.lastName);
  const email = raw.email.trim().toLowerCase();
  if (!firstName || !lastName) return { ok: false, error: "Le prénom et le nom sont obligatoires." };
  if (firstName.length > 60 || lastName.length > 60) return { ok: false, error: "Le prénom et le nom sont limités à 60 caractères." };
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "L'adresse e-mail n'est pas valide." };
  }
  const role = INVITABLE_ROLES.find((r) => r === raw.role);
  if (!role) return { ok: false, error: "Choisissez un rôle : formateur ou apprenant." };
  return { ok: true, value: { firstName, lastName, email, role } };
}

export function validatePassword(password: string, confirmation: string): Validation<string> {
  if (password.length < PASSWORD_MIN) return { ok: false, error: `Le mot de passe doit contenir au moins ${PASSWORD_MIN} caractères.` };
  if (new TextEncoder().encode(password).length > PASSWORD_MAX) return { ok: false, error: "Le mot de passe est trop long." };
  if (!/[a-z]/i.test(password) || !/\d/.test(password)) {
    return { ok: false, error: "Le mot de passe doit contenir au moins une lettre et un chiffre." };
  }
  if (password !== confirmation) return { ok: false, error: "Les deux mots de passe sont différents." };
  return { ok: true, value: password };
}

export type LinkType = "invite" | "recovery";

/**
 * Le jeton est placé après « # » : cette partie d'une adresse n'est jamais envoyée au serveur,
 * il n'apparaît donc pas dans les journaux d'accès.
 */
export function buildInviteLink(origin: string, token: string, type: LinkType): string {
  return `${origin.replace(/\/+$/, "")}/invitation#${new URLSearchParams({ token, type }).toString()}`;
}

export function parseInviteFragment(hash: string): { token: string; type: LinkType } | null {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const token = params.get("token") ?? "";
  const type = params.get("type");
  if (!/^[\w-]{20,200}$/.test(token) || (type !== "invite" && type !== "recovery")) return null;
  return { token, type };
}
