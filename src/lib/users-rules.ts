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

export const JOB_FIELD_MAX = 100;

export type JobInfo = { jobTitle: string | null; department: string | null; managerId: string | null };

/**
 * Fonction, service et manager (tous facultatifs). Le manager doit être un membre de l'organisme :
 * la liste « members » vient de la base (droits de l'administrateur), jamais du formulaire.
 */
export function validateJobInfo(
  raw: { jobTitle: string; department: string; managerId: string },
  members: readonly { id: string }[],
  selfId?: string,
): Validation<JobInfo> {
  const jobTitle = clean(raw.jobTitle);
  const department = clean(raw.department);
  if (jobTitle.length > JOB_FIELD_MAX || department.length > JOB_FIELD_MAX) {
    return { ok: false, error: `La fonction et le service sont limités à ${JOB_FIELD_MAX} caractères.` };
  }
  const managerId = raw.managerId.trim();
  if (managerId && managerId === selfId) return { ok: false, error: "Une personne ne peut pas être son propre manager." };
  if (managerId && !members.some((m) => m.id === managerId)) {
    return { ok: false, error: "Le manager choisi est introuvable dans votre organisme." };
  }
  return { ok: true, value: { jobTitle: jobTitle || null, department: department || null, managerId: managerId || null } };
}

/**
 * Parcours à attribuer à l'invitation : seulement à un apprenant, et seulement des parcours
 * publiés de l'organisme (la liste « published » vient de la base, jamais du formulaire).
 */
export function coursesToAssign(role: InvitableRole, requested: readonly string[], published: readonly { id: string }[]): string[] {
  if (role !== "learner") return [];
  const allowed = new Set(published.map((c) => c.id));
  return [...new Set(requested)].filter((id) => allowed.has(id));
}

/** Compte désactivé : Supabase le note par une date de fin de blocage dans le futur. */
export function isDeactivated(account: object | null | undefined, now: Date = new Date()): boolean {
  const until = (account as { banned_until?: string | null } | null | undefined)?.banned_until;
  return Boolean(until) && Date.parse(until!) > now.getTime();
}

/** On ne désactive ni un administrateur ni soi-même : l'organisme ne doit pas perdre son accès. */
export function canChangeAccess(actorId: string, target: { id: string; role: string }): boolean {
  return target.id !== actorId && target.role !== "admin";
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
