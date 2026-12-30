// Trame de convention de formation à compléter, au format RTF (ouvrable et modifiable dans Word). Logique pure.
// ⚠️ À REVOIR AVANT MISE EN VENTE : trame indicative, à faire valider par un juriste.

/** Échappe un texte pour RTF : caractères spéciaux et lettres accentuées (notation \uN). */
export function escapeRtf(value: string): string {
  return value
    .replace(/[\\{}]/g, (c) => `\\${c}`)
    .replace(/[\u0080-\uffff]/g, (c) => {
      const code = c.charCodeAt(0);
      return `\\u${code > 32767 ? code - 65536 : code}?`;
    })
    .replace(/\n/g, "\\line ");
}

const BLANK = "........................................................";

export function conventionTemplate(organization: { name: string; activityNumber: string | null }): string {
  const paragraph = (text: string) => `{\\pard\\sa160 ${escapeRtf(text)}\\par}`;
  const heading = (text: string) => `{\\pard\\sb200\\sa120\\b ${escapeRtf(text)}\\par}`;
  const body = [
    `{\\pard\\qc\\sa240\\b\\fs32 ${escapeRtf("CONVENTION DE FORMATION PROFESSIONNELLE")}\\par}`,
    paragraph("Trame indicative à compléter et à faire valider par un juriste avant toute signature."),
    heading("Entre les soussignés"),
    paragraph(`L'organisme de formation : ${organization.name}\nNuméro de déclaration d'activité : ${organization.activityNumber || BLANK}\nAdresse : ${BLANK}\nReprésenté par : ${BLANK}`),
    paragraph(`Et l'entreprise cliente : ${BLANK}\nSIRET : ${BLANK}\nAdresse : ${BLANK}\nReprésentée par : ${BLANK}`),
    heading("Article 1 : objet"),
    paragraph(`Intitulé de la formation : ${BLANK}\nNature de l'action : ${BLANK}`),
    heading("Article 2 : objectifs et contenu"),
    paragraph(`Objectifs : ${BLANK}\nProgramme : ${BLANK}\nPrérequis : ${BLANK}`),
    heading("Article 3 : durée et modalités"),
    paragraph(`Durée : ${BLANK}\nDates ou période : du ${BLANK} au ${BLANK}\nModalités (à distance, présentiel) et moyens pédagogiques : ${BLANK}\nSuivi et évaluation : ${BLANK}`),
    heading("Article 4 : participants"),
    paragraph(`Nombre de participants : ${BLANK}\nNoms : ${BLANK}`),
    heading("Article 5 : prix et règlement"),
    paragraph(`Prix hors taxes : ${BLANK}\nTVA : ${BLANK}\nModalités de règlement : ${BLANK}`),
    heading("Article 6 : annulation, abandon et litiges"),
    paragraph(`Conditions d'annulation ou de report : ${BLANK}\nConséquences d'une inexécution ou d'un abandon : ${BLANK}\nRèglement des litiges : ${BLANK}`),
    heading("Signatures"),
    paragraph(`Fait à ${BLANK}, le ${BLANK}, en deux exemplaires.`),
    paragraph("Pour l'organisme de formation (nom, qualité, signature) :\n\n\nPour l'entreprise cliente (nom, qualité, signature et cachet) :"),
  ].join("\n");
  return `{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Calibri;}}\\paperw11906\\paperh16838\\margl1134\\margr1134\\f0\\fs22\n${body}\n}`;
}
