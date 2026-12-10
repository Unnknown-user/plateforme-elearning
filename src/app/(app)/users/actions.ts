"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { requireUser } from "@/lib/session";
import { createAdminClient, hasAdminKey } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { buildInviteLink, canChangeAccess, coursesToAssign, isDeactivated, validateJobInfo, validateNewUser } from "@/lib/users-rules";

export type InviteState = {
  error: string | null;
  link: string | null;
  name: string | null;
  /** Compte rendu de l'attribution des parcours, affiché avec le lien. */
  enrolled?: number;
  warning?: string;
};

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

  // Le manager est vérifié avant de créer le compte : la base ne renvoie que les membres de l'organisme.
  const supabase = await createClient();
  const { data: members } = await supabase.from("profiles").select("id").returns<{ id: string }[]>();
  const job = validateJobInfo(
    {
      jobTitle: String(formData.get("jobTitle") ?? ""),
      department: String(formData.get("department") ?? ""),
      managerId: String(formData.get("managerId") ?? ""),
    },
    members ?? [],
  );
  if (!job.ok) return fail(job.error);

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
    job_title: job.value.jobTitle,
    department: job.value.department,
    manager_id: job.value.managerId,
  });
  if (profileError) {
    await service.auth.admin.deleteUser(data.user.id); // pas de compte à moitié créé
    return fail("Le compte n'a pas pu être créé.");
  }

  // Attribution avec les droits de l'administrateur (et non la clé « secret ») : la base re-vérifie tout.
  // Un échec ici n'annule pas le compte : le lien reste valable et l'inscription se fait depuis le parcours.
  const requested = formData.getAll("courseId").map(String);
  let enrolled = 0;
  let warning: string | undefined;
  if (role === "learner" && requested.length > 0) {
    const { data: published } = await supabase.from("courses").select("id").eq("status", "published").returns<{ id: string }[]>();
    const courseIds = coursesToAssign(role, requested, published ?? []);
    const { error: enrollError } = courseIds.length
      ? await supabase.from("enrollments").insert(
          courseIds.map((courseId) => ({ organization_id: admin.organization.id, course_id: courseId, learner_id: data.user.id, enrolled_by: admin.id })),
        )
      : { error: null };
    if (!enrollError) enrolled = courseIds.length;
    if (enrolled < new Set(requested).size) {
      warning = "Tous les parcours n'ont pas pu être attribués : vérifiez le bloc « Inscriptions » de chaque parcours.";
    }
  }

  revalidatePath("/users");
  revalidatePath("/learners");
  return { error: null, name: fullName, link: buildInviteLink(await siteOrigin(), data.properties.hashed_token, "invite"), enrolled, warning };
}

export type JobState = { error: string | null; saved: boolean };

/**
 * Modifie la fonction, le service et le manager d'une personne existante. Avec les droits de
 * l'administrateur (et non la clé « secret ») : la base limite la mise à jour à son organisme, et la clé
 * étrangère composite refuse un manager d'un autre organisme. Changer de manager date le rattachement
 * (trigger) et prévient le nouveau manager.
 */
export async function updateUserJob(_prev: JobState, formData: FormData): Promise<JobState> {
  await requireUser("organization:manage");
  const userId = String(formData.get("userId") ?? "");

  const supabase = await createClient();
  const { data: members } = await supabase.from("profiles").select("id").returns<{ id: string }[]>();
  if (!(members ?? []).some((m) => m.id === userId)) return { error: "Personne introuvable.", saved: false };

  const job = validateJobInfo(
    {
      jobTitle: String(formData.get("jobTitle") ?? ""),
      department: String(formData.get("department") ?? ""),
      managerId: String(formData.get("managerId") ?? ""),
    },
    members ?? [],
    userId,
  );
  if (!job.ok) return { error: job.error, saved: false };

  const { data, error } = await supabase
    .from("profiles")
    .update({ job_title: job.value.jobTitle, department: job.value.department, manager_id: job.value.managerId })
    .eq("id", userId)
    .select("id");
  if (error || !data?.length) return { error: "Les modifications n'ont pas pu être enregistrées.", saved: false };

  revalidatePath("/users");
  revalidatePath("/team");
  return { error: null, saved: true };
}

/**
 * Retire (ou rend) l'accès d'une personne sans supprimer son compte : une suppression effacerait
 * en cascade ses preuves de formation.
 */
export async function setUserAccess(formData: FormData): Promise<void> {
  const admin = await requireUser("organization:manage");
  if (!hasAdminKey()) throw new Error(NO_KEY);

  // Lecture avec les droits de l'administrateur : la base ne renvoie que SON organisme.
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", String(formData.get("userId") ?? ""))
    .maybeSingle<{ id: string; role: string }>();
  if (!profile || !canChangeAccess(admin.id, profile)) throw new Error("Cet accès ne peut pas être modifié.");

  const deactivate = formData.get("access") === "off";
  const { error } = await createAdminClient().auth.admin.updateUserById(profile.id, {
    ban_duration: deactivate ? "876000h" : "none", // environ 100 ans : jusqu'à réactivation
  });
  if (error) throw new Error("L'accès n'a pas pu être modifié.");
  revalidatePath("/users");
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
  if (isDeactivated(account.user)) return fail("Ce compte est désactivé : réactivez-le d'abord.");
  const { data, error } = await service.auth.admin.generateLink({ type: "recovery", email: account.user.email });
  if (error || !data.properties) return fail("Le lien n'a pas pu être créé.");

  return { error: null, name: profile.full_name, link: buildInviteLink(await siteOrigin(), data.properties.hashed_token, "recovery") };
}
