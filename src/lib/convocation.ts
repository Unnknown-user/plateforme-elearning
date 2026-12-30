// Convocation : texte et PDF (logique pure). Les données sont figées par la base (migration 0027).
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { safeText, wrap } from "@/lib/attestation";
import { formatFamilyFirst } from "@/lib/learner-search";
import { formatDateFr, formatSeconds } from "@/lib/tracking";

export type ConvocationRecord = {
  organizationName: string;
  learnerName: string;
  learnerLastName: string | null;
  courseTitle: string;
  objectives: string;
  plannedMinutes: number;
  dueDays: number | null;
};

export type Convocation = { id: string; courseId: string; learnerId: string; record: ConvocationRecord; convokedAt: string; acknowledgedAt: string | null };

export const ACCESS_TEXT = "Formation à distance, accessible sur la plateforme avec vos identifiants personnels.";

export function convocationName(record: ConvocationRecord): string {
  return formatFamilyFirst(record.learnerName, record.learnerLastName);
}

/** Informations portées à la connaissance de l'apprenant (écran et PDF affichent les mêmes). */
export function convocationFacts(record: ConvocationRecord): [string, string][] {
  return [
    ["Durée prévue", record.plannedMinutes ? formatSeconds(record.plannedMinutes * 60) : "Non précisée"],
    ["Délai", record.dueDays ? `À terminer dans les ${record.dueDays} jours suivant votre inscription` : "Sans date limite"],
    ["Modalités", ACCESS_TEXT],
  ];
}

export function convocationObjectives(record: ConvocationRecord): string[] {
  return record.objectives.split("\n").map((l) => l.trim()).filter(Boolean);
}

export async function generateConvocation(c: Convocation): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const margin = 56;
  const width = page.getWidth() - margin * 2;
  let y = page.getHeight() - margin;
  const write = (text: string, size = 11, font = regular) => {
    for (const line of wrap(font, size, text, width)) {
      if (y < 90) return;
      page.drawText(safeText(font, line), { x: margin, y, size, font, color: rgb(0.09, 0.09, 0.09) });
      y -= size + 5;
    }
  };

  write(c.record.organizationName, 14, bold);
  y -= 30;
  write("CONVOCATION À UNE FORMATION", 18, bold);
  y -= 16;
  write(`À l'attention de : ${convocationName(c.record)}`);
  write(`Émise le ${formatDateFr(c.convokedAt)}`);
  y -= 14;
  write("Vous êtes inscrit(e) à la formation :");
  write(c.record.courseTitle, 14, bold);
  y -= 12;
  for (const [label, value] of convocationFacts(c.record)) write(`${label} : ${value}`);
  const objectives = convocationObjectives(c.record);
  if (objectives.length) {
    y -= 12;
    write("Objectifs pédagogiques", 11, bold);
    objectives.forEach((o) => write(`• ${o}`));
  }
  y -= 24;
  write(c.acknowledgedAt ? `Réception confirmée en ligne par la personne le ${formatDateFr(c.acknowledgedAt)}.` : "Réception non encore confirmée.", 11, bold);
  page.drawText(safeText(regular, "Document de démonstration : mentions à valider avant tout usage officiel."), {
    x: margin, y: 48, size: 8, font: regular, color: rgb(0.4, 0.4, 0.43),
  });
  return pdf.save();
}
