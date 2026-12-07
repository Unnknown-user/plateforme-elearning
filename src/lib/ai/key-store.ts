// Lecture et écriture de la clé API d'un organisme. Serveur uniquement.
// L'appelant doit avoir vérifié le rôle ; l'identifiant d'organisme vient toujours de la session.
import "server-only";
import { createAdminClient, hasAdminKey } from "@/lib/supabase/admin";
import { decryptSecret, encryptSecret } from "./secret-box";

function encryptionSecret(): string | null {
  const secret = process.env.AI_KEY_ENCRYPTION_SECRET;
  return secret && secret.length >= 32 ? secret : null;
}

export function aiConfigured(): boolean {
  return hasAdminKey() && encryptionSecret() !== null;
}

export async function getKeyHint(organizationId: string): Promise<string | null> {
  if (!aiConfigured()) return null;
  const { data } = await createAdminClient()
    .from("organization_ai_settings")
    .select("key_hint")
    .eq("organization_id", organizationId)
    .maybeSingle<{ key_hint: string }>();
  return data?.key_hint ?? null;
}

export async function getApiKey(organizationId: string): Promise<string | null> {
  const secret = encryptionSecret();
  if (!secret || !hasAdminKey()) return null;
  const { data } = await createAdminClient()
    .from("organization_ai_settings")
    .select("encrypted_key")
    .eq("organization_id", organizationId)
    .maybeSingle<{ encrypted_key: string }>();
  return data ? decryptSecret(data.encrypted_key, secret) : null;
}

export async function saveApiKey(organizationId: string, apiKey: string): Promise<boolean> {
  const secret = encryptionSecret();
  if (!secret) return false;
  const { error } = await createAdminClient().from("organization_ai_settings").upsert({
    organization_id: organizationId,
    encrypted_key: encryptSecret(apiKey, secret),
    key_hint: apiKey.slice(-4),
    updated_at: new Date().toISOString(),
  });
  return !error;
}

export async function deleteApiKey(organizationId: string): Promise<boolean> {
  const { error } = await createAdminClient().from("organization_ai_settings").delete().eq("organization_id", organizationId);
  return !error;
}
