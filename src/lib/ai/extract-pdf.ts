// Extraction du texte d'un PDF, page par page. Un PDF scanné (images) ne contient pas de texte.
import { extractText, getDocumentProxy } from "unpdf";

export async function extractPdfPages(bytes: Uint8Array): Promise<string[] | null> {
  try {
    const pdf = await getDocumentProxy(bytes);
    const { text } = await extractText(pdf, { mergePages: false });
    return text;
  } catch {
    return null;
  }
}
