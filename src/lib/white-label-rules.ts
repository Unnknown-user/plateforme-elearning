// Règles de saisie de la marque blanche (logique pure, utilisable aussi côté navigateur).

export const SLUG_MIN = 3;
export const SLUG_MAX = 40;
export const WELCOME_TITLE_MAX = 80;
export const WELCOME_TEXT_MAX = 400;

type Validation<T> = { ok: true; value: T } | { ok: false; error: string };

/** Identifiant dans l'adresse de connexion : minuscules, chiffres et tirets. Vide = pas d'adresse dédiée. */
export function validateSlug(raw: string): Validation<string | null> {
  const slug = raw.trim().toLowerCase();
  if (!slug) return { ok: true, value: null };
  if (slug.length < SLUG_MIN || slug.length > SLUG_MAX) return { ok: false, error: `L'identifiant doit faire entre ${SLUG_MIN} et ${SLUG_MAX} caractères.` };
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return { ok: false, error: "L'identifiant ne peut contenir que des lettres sans accent, des chiffres et des tirets (pas au début ni à la fin)." };
  return { ok: true, value: slug };
}

export type Welcome = { title: string | null; text: string | null };

export function validateWelcome(raw: { title: string; text: string }): Validation<Welcome> {
  const title = raw.title.trim();
  const text = raw.text.trim();
  if (title.length > WELCOME_TITLE_MAX) return { ok: false, error: `Le titre ne doit pas dépasser ${WELCOME_TITLE_MAX} caractères.` };
  if (text.length > WELCOME_TEXT_MAX) return { ok: false, error: `Le message ne doit pas dépasser ${WELCOME_TEXT_MAX} caractères.` };
  return { ok: true, value: { title: title || null, text: text || null } };
}

export type LoginBranding = { name: string; logoUrl: string | null; color: string; title: string | null; text: string | null };

