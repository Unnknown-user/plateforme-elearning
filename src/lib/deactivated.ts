// Comptes désactivés (côté serveur uniquement). L'information est détenue par le service
// d'authentification : il faut la clé « secret » pour la lire.
import { createAdminClient, hasAdminKey } from "@/lib/supabase/admin";
import { isDeactivated } from "@/lib/users-rules";

/**
 * N'appeler qu'après avoir vérifié le droit de la personne connectée, et seulement avec des
 * identifiants déjà filtrés par la base (ceux de son organisme). Ne renvoie que des identifiants.
 */
export async function deactivatedIds(ids: readonly string[]): Promise<Set<string>> {
  if (!hasAdminKey()) return new Set();
  const service = createAdminClient();
  const found = await Promise.all(
    ids.map(async (id) => {
      const { data } = await service.auth.admin.getUserById(id);
      return isDeactivated(data.user) ? id : null;
    }),
  );
  return new Set(found.filter((id): id is string => id !== null));
}
