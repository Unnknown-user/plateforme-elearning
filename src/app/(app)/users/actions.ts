"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { requireUser } from "@/lib/session";
import { createAdminClient, hasAdminKey } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { buildInviteLink, validateNewUser } from "@/lib/users-rules";

export type InviteState = { error: string | null; link: string | null; name: string | null };

const fail = (error: string): InviteState => ({ error, link: null, name: null });
const NO_KEY = "La clé « secret » n'est pas configurée sur ce serveur (voir le README).";

async function siteOrigin(): Promise<string> {
  return process.env.NEXT_PUBLIC_SITE_URL || (await headers()).get("origin") || "http://localhost:3000";
}

export async function inviteUser(_prev: InviteState, formData: FormData): Promise<InviteState> {
  const admin = await requireUser("organization:manage");
  if (!hasAdminKey()) return fail(NO_KEY);

  const parsed = validateNewUser({
    firstName: String(formData.get("firstName") ?? ""),
    lastName: String(formData.get("lastName") ?? ""),
    email: String(formData.get("email") ?? ""),
    role: String(formData.get("role") ?? ""),
  });
  if (!parsed.ok) return fail(parsed.error);
  const { firstName, lastName, email, role } = parsed.value;

  const service = createAdminClient();
  const { data, error } = await service.auth.admin.generateLink({ type: "invite", email });
  if (error || !data.user || !data.properties) {
    return fail("L'invitation n'a pas pu être créée. Un compte existe peut-être déjà avec cet e-mail.");
  }

  // L'organisme vient TOUJOURS de la session de l'administrateur, jamais du formulaire.
  const fullName = `${firstName} ${lastName}`;
  const { error: profileError } = await service.from("profiles").insert({
    id: data.user.id,
    organization_id: admin.organization.id,
    role,
    first_name: firstName,
    last_name: lastName,
    full_name: fullName,
  });
  if (profileError) {
    await service.auth.admin.deleteUser(data.user.id); // pas de compte à moitié créé
    return fail("Le compte n'a pas pu être créé.");
  }

  revalidatePath("/users");
  return { error: null, name: fullName, link: buildInviteLink(await siteOrigin(), data.properties.hashed_token, "invite") };
}

/** Nouveau lien pour une personne qui a perdu le sien ou oublié son mot de passe. */
export async function renewLink(_prev: InviteState, formData: FormData): Promise<InviteState> {
  await requireUser("organization:manage");
  if (!hasAdminKey()) return fail(NO_KEY);

  // Lecture avec les droits de l'administrateur : la base ne renvoie que SON organisme.
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", String(formData.get("userId") ?? ""))
    .maybeSingle<{ id: string; full_name: string; role: string }>();
  // Jamais pour un administrateur : cela permettrait de prendre la main sur son compte.
  if (!profile || profile.role === "admin") return fail("Personne introuvable.");

  const service = createAdminClient();
  const { data: account } = await service.auth.admin.getUserById(profile.id);
  if (!account.user?.email) return fail("Compte introuvable.");
  const { data, error } = await service.auth.admin.generateLink({ type: "recovery", email: account.user.email });
  if (error || !data.properties) return fail("Le lien n'a pas pu être créé.");

  return { error: null, name: profile.full_name, link: buildInviteLink(await siteOrigin(), data.properties.hashed_token, "recovery") };
}
