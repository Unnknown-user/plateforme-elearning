// Règles des conventions déposées (logique pure).
export const CONVENTION_TITLE_MAX = 120;

export type Convention = {
  id: string;
  courseId: string;
  courseTitle: string;
  title: string;
  signedOn: string | null;
  learnerIds: string[];
  filePath: string;
};

export function validateConvention(raw: { title: string; courseId: string; signedOn: string }):
  | { ok: true; value: { title: string; courseId: string; signedOn: string | null } }
  | { ok: false; error: string } {
  const title = raw.title.trim();
  if (!title) return { ok: false, error: "Merci de donner un intitulé à la convention." };
  if (title.length > CONVENTION_TITLE_MAX) return { ok: false, error: `L'intitulé ne doit pas dépasser ${CONVENTION_TITLE_MAX} caractères.` };
  if (!/^[0-9a-f-]{36}$/i.test(raw.courseId)) return { ok: false, error: "Merci de choisir le parcours concerné." };
  if (raw.signedOn && !/^\d{4}-\d{2}-\d{2}$/.test(raw.signedOn)) return { ok: false, error: "La date de signature n'est pas valide." };
  return { ok: true, value: { title, courseId: raw.courseId, signedOn: raw.signedOn || null } };
}

/** Une convention sans personne désignée vaut pour tous les inscrits au parcours. */
export function conventionsFor<T extends Pick<Convention, "courseId" | "learnerIds">>(conventions: readonly T[], courseId: string, learnerId: string): T[] {
  return conventions.filter((c) => c.courseId === courseId && (c.learnerIds.length === 0 || c.learnerIds.includes(learnerId)));
}
