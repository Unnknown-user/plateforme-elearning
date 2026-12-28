import { createClient } from "@/lib/supabase/server";

/**
 * Options activées par le service client à la mise en place de la plateforme (migration 0019).
 * Si la migration n'est pas encore appliquée, la lecture échoue : l'option est alors considérée comme désactivée.
 */
export async function isVideoUploadEnabled(organizationId: string): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("organizations")
    .select("video_upload_enabled")
    .eq("id", organizationId)
    .maybeSingle<{ video_upload_enabled: boolean }>();
  return !error && data?.video_upload_enabled === true;
}
