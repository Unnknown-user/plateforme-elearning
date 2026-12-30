// Réglages du modèle d'attestation de l'organisme (migration 0026).
import { createClient } from "@/lib/supabase/server";
import type { CertificateSettings } from "@/lib/certificate-rules";

/** Null tant que la migration 0026 n'est pas appliquée : l'attestation garde alors son ancien modèle. */
export async function getCertificateSettings(organizationId: string): Promise<CertificateSettings | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("organizations")
    .select("certificate_title, certificate_intro, certificate_footer, certificate_show_time, signature_path")
    .eq("id", organizationId)
    .maybeSingle<{ certificate_title: string | null; certificate_intro: string | null; certificate_footer: string | null; certificate_show_time: boolean; signature_path: string | null }>();
  if (error || !data) return null;
  return {
    title: data.certificate_title,
    intro: data.certificate_intro,
    footer: data.certificate_footer,
    showTime: data.certificate_show_time,
    signaturePath: data.signature_path,
  };
}
