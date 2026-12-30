// Recherche d'apprenants par nom : insensible aux majuscules et aux accents, sur le nom complet.
// Logique pure, testée dans learner-search.test.ts.

export type Searchable = { fullName: string; lastName?: string | null };

/** « Léa  FONTAINE » -> « lea fontaine » : sans accents, en minuscules, espaces simplifiés. */
export function normalizeName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Garde les personnes dont le nom contient chaque mot saisi (« fon lé » retrouve « Léa Fontaine »). */
export function filterLearners<T extends Searchable>(learners: readonly T[], query: string): T[] {
  const words = normalizeName(query).split(" ").filter(Boolean);
  if (words.length === 0) return [...learners];
  return learners.filter((learner) => {
    const name = normalizeName(learner.fullName);
    return words.every((word) => name.includes(word));
  });
}

/** Tri par nom de famille (dernier mot du nom complet), puis par prénom. */
export function sortByFamilyName<T extends Searchable>(learners: readonly T[]): T[] {
  const key = ({ fullName, lastName }: Searchable) => {
    const { family, given } = splitName(fullName, lastName);
    return [normalizeName(family), normalizeName(given)] as const;
  };
  return [...learners].sort((a, b) => {
    const [familyA, firstA] = key(a);
    const [familyB, firstB] = key(b);
    return familyA.localeCompare(familyB, "fr") || firstA.localeCompare(firstB, "fr");
  });
}

/**
 * « Léa Fontaine » -> « FONTAINE Léa » : nom de famille en majuscules, en premier.
 * Le nom de famille enregistré dans le profil fait foi (« Le Gall » reste entier) ; à défaut,
 * c'est le dernier mot du nom complet.
 */
export function formatFamilyFirst(fullName: string, lastName?: string | null): string {
  const { family, given } = splitName(fullName, lastName);
  return given ? `${family.toLocaleUpperCase("fr")} ${given}` : family.toLocaleUpperCase("fr");
}

/** Sépare le nom de famille du reste du nom complet. */
function splitName(fullName: string, lastName?: string | null): { family: string; given: string } {
  const full = fullName.trim().replace(/\s+/g, " ");
  const known = lastName?.trim();
  if (known && full.endsWith(known)) return { family: known, given: full.slice(0, -known.length).trim() };
  const parts = full.split(" ");
  return { family: parts[parts.length - 1] ?? "", given: parts.slice(0, -1).join(" ") };
}

/** Inverse de formatFamilyFirst : « LE GALL Yann » -> nom « LE GALL », prénom « Yann » (les mots en majuscules forment le nom). */
export function splitFamilyFirst(value: string): { family: string; given: string } {
  const words = value.trim().split(/\s+/);
  let count = words.findIndex((word) => word !== word.toLocaleUpperCase("fr"));
  if (count === -1) count = words.length;
  count = Math.max(1, count);
  return { family: words.slice(0, count).join(" "), given: words.slice(count).join(" ") };
}
