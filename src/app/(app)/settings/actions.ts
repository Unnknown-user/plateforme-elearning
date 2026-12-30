"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/session";
import { LOGO_EXTENSIONS, validateBranding, validateLegal, validateLogo } from "@/lib/branding";
import { SIGNATURE_EXTENSIONS, validateCertificate, validateSignature } from "@/lib/certificate-rules";
import { validateSlug, validateWelcome } from "@/lib/white-label-rules";

export type BrandingState = { status: "idle" | "success" | "error"; message: string | null };

export async function updateBranding(_prev: BrandingState, formData: FormData): Promise<BrandingState> {
  // Droit vérifié côté serveur ; la base le re-vérifie (règles RLS) en plus.
  const user = await requireUser("organization:manage");

  const parsed = validateBranding({
    name: String(formData.get("name") ?? ""),
    color: String(formData.get("color") ?? ""),
  });
  if (!parsed.ok) return { status: "error", message: parsed.error };

  const legal = validateLegal({
    activityNumber: String(formData.get("activityNumber") ?? ""),
    signatoryName: String(formData.get("signatoryName") ?? ""),
    signatoryTitle: String(formData.get("signatoryTitle") ?? ""),
  });
  if (!legal.ok) return { status: "error", message: legal.error };

  const supabase = await createClient();
  let logoUrl: string | undefined;

  const file = formData.get("logo");
  if (file instanceof File && file.size > 0) {
    const problem = validateLogo(file);
    if (problem) return { status: "error", message: problem };

    // Le dossier porte l'identifiant de l'organisme : la base refuse tout envoi ailleurs.
    const path = `${user.organization.id}/logo-${crypto.randomUUID()}.${LOGO_EXTENSIONS[file.type]}`;
    const { error } = await supabase.storage.from("logos").upload(path, file, { contentType: file.type });
    if (error) return { status: "error", message: "Le logo n'a pas pu être envoyé. Réessayez." };
    logoUrl = supabase.storage.from("logos").getPublicUrl(path).data.publicUrl;
  }
  // Un nouveau logo l'emporte ; sinon la case « Retirer le logo » remet l'avatar à initiales.
  const removeLogo = !logoUrl && formData.get("removeLogo") === "on";

  const { data, error } = await supabase
    .from("organizations")
    .update({
      name: parsed.value.name,
      primary_color: parsed.value.color,
      activity_number: legal.value.activityNumber,
      signatory_name: legal.value.signatoryName,
      signatory_title: legal.value.signatoryTitle,
      ...(logoUrl ? { logo_url: logoUrl } : removeLogo ? { logo_url: null } : {}),
    })
    .eq("id", user.organization.id)
    .select("id");
  if (error || !data?.length) {
    return { status: "error", message: "Les modifications n'ont pas pu être enregistrées." };
  }

  revalidatePath("/", "layout");
  return { status: "success", message: "Modifications enregistrées." };
}

export async function updateWelcome(_prev: BrandingState, formData: FormData): Promise<BrandingState> {
  const user = await requireUser("organization:manage");
  const slug = validateSlug(String(formData.get("slug") ?? ""));
  if (!slug.ok) return { status: "error", message: slug.error };
  const welcome = validateWelcome({ title: String(formData.get("welcomeTitle") ?? ""), text: String(formData.get("welcomeText") ?? "") });
  if (!welcome.ok) return { status: "error", message: welcome.error };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("organizations")
    .update({ slug: slug.value, welcome_title: welcome.value.title, welcome_text: welcome.value.text })
    .eq("id", user.organization.id)
    .select("id");
  if (error?.code === "23505") return { status: "error", message: "Cet identifiant est déjà utilisé par un autre organisme. Choisissez-en un autre." };
  if (error || !data?.length) {
    return { status: "error", message: "Les modifications n'ont pas pu être enregistrées. Cette fonction demande que la migration 0022 soit appliquée." };
  }
  revalidatePath("/", "layout");
  return { status: "success", message: "Modifications enregistrées." };
}

export async function updateCertificate(_prev: BrandingState, formData: FormData): Promise<BrandingState> {
  const user = await requireUser("organization:manage");
  const texts = validateCertificate({
    title: String(formData.get("title") ?? ""),
    intro: String(formData.get("intro") ?? ""),
    footer: String(formData.get("footer") ?? ""),
  });
  if (!texts.ok) return { status: "error", message: texts.error };

  const supabase = await createClient();
  let signaturePath: string | undefined;
  const file = formData.get("signature");
  if (file instanceof File && file.size > 0) {
    const problem = validateSignature(file);
    if (problem) return { status: "error", message: problem };
    signaturePath = `${user.organization.id}/signature-${crypto.randomUUID()}.${SIGNATURE_EXTENSIONS[file.type]}`;
    const { error } = await supabase.storage.from("course-files").upload(signaturePath, file, { contentType: file.type });
    if (error) return { status: "error", message: "La signature n'a pas pu être envoyée. Vérifiez que la migration 0021 est appliquée." };
  }
  // L'ancienne image n'est pas effacée : les attestations déjà inscrites au registre s'en servent.
  const removeSignature = !signaturePath && formData.get("removeSignature") === "on";

  const { data, error } = await supabase
    .from("organizations")
    .update({
      certificate_title: texts.value.title,
      certificate_intro: texts.value.intro,
      certificate_footer: texts.value.footer,
      certificate_show_time: formData.get("showTime") === "on",
      ...(signaturePath ? { signature_path: signaturePath } : removeSignature ? { signature_path: null } : {}),
    })
    .eq("id", user.organization.id)
    .select("id");
  if (error || !data?.length) {
    return { status: "error", message: "Les modifications n'ont pas pu être enregistrées. Cette fonction demande que la migration 0026 soit appliquée." };
  }
  revalidatePath("/settings");
  return { status: "success", message: "Modèle enregistré." };
}

export async function updateExternalClients(_prev: BrandingState, formData: FormData): Promise<BrandingState> {
  const user = await requireUser("organization:manage");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("organizations")
    .update({ trains_external_clients: formData.get("enabled") === "on" })
    .eq("id", user.organization.id)
    .select("id");
  if (error || !data?.length) {
    return { status: "error", message: "La modification n'a pas pu être enregistrée. Cette fonction demande que la migration 0029 soit appliquée." };
  }
  revalidatePath("/", "layout");
  return { status: "success", message: "Modification enregistrée." };
}
