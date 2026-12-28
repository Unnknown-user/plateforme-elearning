// Marque blanche poussée : adresse de connexion de l'organisme et message d'accueil (migration 0022).
import { createClient } from "@/lib/supabase/server";
import type { LoginBranding } from "@/lib/white-label-rules";

export type WhiteLabel = { slug: string | null; welcomeTitle: string | null; welcomeText: string | null };

/** Réglages de l'organisme connecté. Sans la migration 0022, la lecture échoue : tout est alors vide. */
export async function getWhiteLabel(organizationId: string): Promise<WhiteLabel> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("organizations")
    .select("slug, welcome_title, welcome_text")
    .eq("id", organizationId)
    .maybeSingle<{ slug: string | null; welcome_title: string | null; welcome_text: string | null }>();
  if (error || !data) return { slug: null, welcomeTitle: null, welcomeText: null };
  return { slug: data.slug, welcomeTitle: data.welcome_title, welcomeText: data.welcome_text };
}

/** Image de marque affichable avant la connexion (aucune autre donnée de l'organisme). Nul si l'adresse est inconnue. */
export async function getLoginBranding(slug: string): Promise<LoginBranding | null> {
  if (!/^[a-z0-9-]{3,40}$/i.test(slug)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("login_branding", { p_slug: slug });
  const row = (data as { name: string; logo_url: string | null; primary_color: string; welcome_title: string | null; welcome_text: string | null }[] | null)?.[0];
  if (error || !row) return null;
  return { name: row.name, logoUrl: row.logo_url, color: row.primary_color, title: row.welcome_title, text: row.welcome_text };
}
