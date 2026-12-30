// Contenu figé d'une attestation (registre numéroté, migration 0025) et son empreinte. Logique pure, serveur.
import { createHash } from "node:crypto";
import type { CertificateSettings } from "@/lib/certificate-rules";

export type AttestationRecord = {
  organizationName: string;
  activityNumber: string | null;
  signatoryName: string | null;
  signatoryTitle: string | null;
  learnerName: string;
  courseTitle: string;
  plannedMinutes: number;
  timeSeconds: number;
  startedAt: string | null;
  completedAt: string | null;
  objectives: string[];
  quizResults: { title: string; bestScore: number }[];
  /** Absents des attestations inscrites avant le modèle personnalisable. */
  nature?: string;
  assessment?: "passed" | "none";
  template?: CertificateSettings;
};

export type RegisterEntry = { number: string; issuedAt: string; record: AttestationRecord; fingerprint: string };

// La base (jsonb) ne conserve pas l'ordre des clés : on les trie pour que l'empreinte reste vérifiable.
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

/** Empreinte SHA-256 du contenu : toute modification du contenu enregistré la change. */
export function fingerprint(record: AttestationRecord): string {
  return createHash("sha256").update(canonical(record)).digest("hex");
}
