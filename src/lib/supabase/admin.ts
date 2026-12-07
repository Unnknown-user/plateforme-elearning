// Client Supabase « tous droits » (clé secret) : il IGNORE les règles d'isolation.
// Réservé au serveur et à la gestion des comptes. Toute action qui l'utilise doit d'abord vérifier
// le rôle de la personne connectée et se limiter à SON organisme.
// ⚠️ À REVOIR AVANT MISE EN VENTE : audit de chaque usage, rotation de la clé, journal des actions.
import "server-only";
import { createClient } from "@supabase/supabase-js";

export function hasAdminKey(): boolean {
  return Boolean(process.env.SUPABASE_SECRET_KEY);
}

export function createAdminClient() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error("La variable SUPABASE_SECRET_KEY n'est pas renseignée.");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
