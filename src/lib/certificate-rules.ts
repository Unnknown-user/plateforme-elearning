// Règles de saisie du modèle d'attestation (logique pure, utilisable aussi côté navigateur).
export const CERT_TITLE_MAX = 80;
export const CERT_INTRO_MAX = 200;
export const CERT_FOOTER_MAX = 300;
export const SIGNATURE_MAX_BYTES = 1_048_576; // 1 Mo
export const DEFAULT_CERT_TITLE = "Attestation de fin de formation";
export const TRAINING_NATURE = "Formation à distance";

/** Formats lisibles par le générateur de PDF (pas de WebP ni de SVG). */
export const SIGNATURE_EXTENSIONS: Record<string, "png" | "jpg"> = { "image/png": "png", "image/jpeg": "jpg" };

export type CertificateSettings = {
  title: string | null;
  intro: string | null;
  footer: string | null;
  showTime: boolean;
  signaturePath: string | null;
};

type Texts = Pick<CertificateSettings, "title" | "intro" | "footer">;

export function validateCertificate(raw: { title: string; intro: string; footer: string }): { ok: true; value: Texts } | { ok: false; error: string } {
  const title = raw.title.trim();
  const intro = raw.intro.trim();
  const footer = raw.footer.replace(/\s+/g, " ").trim();
  if (title.length > CERT_TITLE_MAX) return { ok: false, error: `Le titre ne doit pas dépasser ${CERT_TITLE_MAX} caractères.` };
  if (intro.length > CERT_INTRO_MAX) return { ok: false, error: `La phrase d'introduction ne doit pas dépasser ${CERT_INTRO_MAX} caractères.` };
  if (footer.length > CERT_FOOTER_MAX) return { ok: false, error: `Le pied de page ne doit pas dépasser ${CERT_FOOTER_MAX} caractères.` };
  return { ok: true, value: { title: title || null, intro: intro || null, footer: footer || null } };
}

export function validateSignature(file: { type: string; size: number }): string | null {
  if (!(file.type in SIGNATURE_EXTENSIONS)) return "La signature doit être une image PNG ou JPEG.";
  if (file.size > SIGNATURE_MAX_BYTES) return "La signature ne doit pas dépasser 1 Mo.";
  return null;
}
