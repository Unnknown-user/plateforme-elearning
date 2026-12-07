"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { parseInviteFragment, validatePassword } from "@/lib/users-rules";

export type AcceptState = { error: string | null };

// Le jeton n'est consommé qu'à la validation du formulaire : l'aperçu automatique d'un lien
// (messagerie, antivirus) ne le « grille » pas.
export async function acceptInvitation(_prev: AcceptState, formData: FormData): Promise<AcceptState> {
  const link = parseInviteFragment(String(formData.get("fragment") ?? ""));
  if (!link) return { error: "Ce lien est incomplet. Demandez un nouveau lien à votre organisme." };
  const password = validatePassword(String(formData.get("password") ?? ""), String(formData.get("confirmation") ?? ""));
  if (!password.ok) return { error: password.error };

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ type: link.type, token_hash: link.token });
  if (error) return { error: "Ce lien a expiré ou a déjà été utilisé. Demandez un nouveau lien à votre organisme." };

  const { error: updateError } = await supabase.auth.updateUser({ password: password.value });
  if (updateError) {
    await supabase.auth.signOut();
    return { error: "Le mot de passe a été refusé. Demandez un nouveau lien et choisissez un mot de passe différent." };
  }
  redirect("/dashboard");
}
