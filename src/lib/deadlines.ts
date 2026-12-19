// Dates limites : logique pure, testée dans deadlines.test.ts.
// Les dates sont des jours de calendrier à l'heure de Paris (« 2026-12-31 ») : une échéance vaut jusqu'au soir.

/** Nombre de jours avant l'échéance à partir duquel on affiche un rappel. */
export const SOON_DAYS = 7;
export const DUE_DAYS_MAX = 730;

export type DeadlineState = "ok" | "soon" | "overdue";
/** Rien si le parcours n'a pas de délai ou s'il est terminé. */
export type Deadline = { dueOn: string; daysLeft: number; state: DeadlineState } | null;

const parisDay = (date: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
const dayNumber = (day: string) => Date.parse(`${day}T00:00:00Z`) / 86_400_000;

export function computeDeadline(
  input: { dueDays: number | null; dueSetAt: string | null; enrolledAt: string | null; completed: boolean },
  now: Date,
): Deadline {
  const { dueDays, dueSetAt, enrolledAt, completed } = input;
  if (completed || !dueDays || !enrolledAt) return null;
  // Le délai court depuis l'inscription, ou depuis le jour où il a été fixé si celui-ci est plus récent.
  const start = Math.max(Date.parse(enrolledAt), dueSetAt ? Date.parse(dueSetAt) : 0);
  const due = dayNumber(parisDay(new Date(start))) + dueDays;
  const daysLeft = due - dayNumber(parisDay(now));
  return {
    dueOn: new Date(due * 86_400_000).toISOString().slice(0, 10),
    daysLeft,
    state: daysLeft < 0 ? "overdue" : daysLeft <= SOON_DAYS ? "soon" : "ok",
  };
}

/** Texte affiché à côté d'un parcours. */
export function deadlineLabel(deadline: Deadline): string {
  if (!deadline) return "";
  const date = deadline.dueOn.split("-").reverse().join("/");
  if (deadline.state === "overdue") return `En retard (échéance le ${date})`;
  if (deadline.daysLeft === 0) return "À terminer aujourd'hui";
  if (deadline.state === "soon") return `Plus que ${deadline.daysLeft} jour${deadline.daysLeft > 1 ? "s" : ""} (le ${date})`;
  return `À terminer avant le ${date}`;
}

/** Saisie du délai dans le formulaire d'un parcours : vide = pas de date limite. */
export function parseDueDays(raw: string): { ok: true; value: number | null } | { ok: false; error: string } {
  if (raw.trim() === "") return { ok: true, value: null };
  const days = Number(raw);
  if (!Number.isInteger(days) || days < 1 || days > DUE_DAYS_MAX) {
    return { ok: false, error: `Le délai doit être un nombre de jours entre 1 et ${DUE_DAYS_MAX}.` };
  }
  return { ok: true, value: days };
}
