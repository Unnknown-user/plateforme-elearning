import { Card, PageHeader } from "@/components/page-header";
import { initials } from "@/lib/branding";
import { formatFamilyFirst, sortByFamilyName } from "@/lib/learner-search";
import { isRole, ROLE_LABELS } from "@/lib/permissions";
import { requireUser } from "@/lib/session";
import { createAdminClient, hasAdminKey } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { ConfirmButton } from "@/components/confirm-button";
import { describeJob } from "@/lib/team";
import { canChangeAccess, isDeactivated } from "@/lib/users-rules";
import { setUserAccess } from "./actions";
import { EditJobForm, InviteForm, RenewLinkForm } from "./user-forms";

// Colonnes de la liste (grand écran) : personne, poste et manager, statut, actions (3 boutons à emplacement fixe).
const COLUMNS = "xl:grid-cols-[minmax(12rem,2fr)_minmax(9rem,1.5fr)_7.5rem_22rem]";

export default async function UsersPage() {
  const currentUser = await requireUser("organization:manage");
  const supabase = await createClient();
  // La base ne renvoie que les membres de l'organisme de la personne connectée.
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, last_name, role, job_title, department, manager_id")
    .returns<
      { id: string; full_name: string; last_name: string | null; role: string; job_title: string | null; department: string | null; manager_id: string | null }[]
    >();
  const members = sortByFamilyName(
    (data ?? []).map((p) => ({
      id: p.id,
      fullName: p.full_name,
      lastName: p.last_name,
      role: p.role,
      jobTitle: p.job_title,
      department: p.department,
      managerId: p.manager_id,
    })),
  );
  const nameById = new Map(members.map((m) => [m.id, formatFamilyFirst(m.fullName, m.lastName)]));
  const departments = [...new Set(members.map((m) => m.department).filter((d): d is string => Boolean(d)))].sort((a, b) =>
    a.localeCompare(b, "fr"),
  );

  // Parcours proposés à l'invitation : un apprenant ne voit que les parcours publiés.
  const { data: courses } = await supabase
    .from("courses")
    .select("id, title")
    .eq("status", "published")
    .order("title")
    .returns<{ id: string; title: string }[]>();

  // E-mails et dernière connexion : uniquement pour les membres listés ci-dessus.
  const ready = hasAdminKey();
  const accounts = new Map<string, { email: string; signedIn: boolean; deactivated: boolean }>();
  if (ready) {
    const service = createAdminClient();
    await Promise.all(
      members.map(async (m) => {
        const { data: account } = await service.auth.admin.getUserById(m.id);
        if (account.user) {
          accounts.set(m.id, {
            email: account.user.email ?? "",
            signedIn: Boolean(account.user.last_sign_in_at),
            deactivated: isDeactivated(account.user),
          });
        }
      }),
    );
  }

  return (
    <>
      <PageHeader title="Utilisateurs" description="Invitez vos formateurs et vos apprenants." />
      <Card className="mb-8">
        {ready ? (
          <InviteForm
            courses={courses ?? []}
            members={members.map((m) => ({ id: m.id, name: nameById.get(m.id) ?? m.fullName }))}
            departments={departments}
          />
        ) : (
          <p className="text-sm text-zinc-700">
            Pour inviter des personnes, ajoutez la variable <code>SUPABASE_SECRET_KEY</code> dans le fichier <code>.env.local</code>{" "}
            (voir le README), puis redémarrez l&apos;application.
          </p>
        )}
      </Card>
      <Card className="p-0">
        {/* Mêmes colonnes pour toutes les lignes : identité, poste (fonction, service, manager), statut, actions.
            Le tableau ne s'affiche en colonnes que sur grand écran : la page est limitée à environ 59 rem de large. */}
        <div className={`hidden border-b border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-zinc-600 xl:grid xl:gap-4 ${COLUMNS}`}>
          <span>Personne</span>
          <span>Poste et manager</span>
          <span>Statut</span>
          <span className="text-right">Actions</span>
        </div>
        <ul className="divide-y divide-zinc-100">
          {members.map((m) => {
            const account = accounts.get(m.id);
            const off = Boolean(account?.deactivated);
            const manager = m.managerId ? nameById.get(m.managerId) : null;
            const job = describeJob(m);
            return (
              <li
                key={m.id}
                className={`grid gap-3 border-l-4 p-4 xl:items-center xl:gap-4 ${COLUMNS} ${
                  off ? "border-l-red-300 bg-zinc-50" : "border-l-transparent"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                      off ? "bg-zinc-300 text-zinc-600" : "bg-[var(--brand)] text-[var(--brand-contrast)]"
                    }`}
                  >
                    {initials(m.fullName)}
                  </span>
                  <span className="min-w-0">
                    <span className={`block font-medium ${off ? "text-zinc-500 line-through" : "text-zinc-900"}`}>
                      {formatFamilyFirst(m.fullName, m.lastName)}
                    </span>
                    {account && <span className="block truncate text-sm text-zinc-600">{account.email}</span>}
                  </span>
                </div>
                <div className={`min-w-0 text-sm ${off ? "text-zinc-500" : "text-zinc-700"}`}>
                  <span className="block truncate">{job || <span className="text-zinc-400">Fonction non renseignée</span>}</span>
                  <span className="block truncate text-zinc-500">{manager ? `Manager : ${manager}` : "Sans manager"}</span>
                </div>
                <div className="flex flex-wrap items-start gap-1.5 xl:flex-col">
                  <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
                    {isRole(m.role) ? ROLE_LABELS[m.role] : m.role}
                  </span>
                  {off ? (
                    <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-800">Accès retiré</span>
                  ) : (
                    account && !account.signedIn && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">Jamais connecté</span>
                    )
                  )}
                </div>
                {/* Trois emplacements fixes : « Nouveau lien », « Modifier », « Retirer / Réactiver » restent alignés d'une ligne à l'autre. */}
                <div className="flex flex-wrap items-start gap-2 xl:grid xl:grid-cols-[8.25rem_6.25rem_6.25rem] xl:justify-end">
                {ready && m.role !== "admin" && !off ? <RenewLinkForm userId={m.id} /> : <span aria-hidden className="hidden xl:block" />}
                <EditJobForm
                  userId={m.id}
                  userName={nameById.get(m.id) ?? m.fullName}
                  jobTitle={m.jobTitle}
                  department={m.department}
                  managerId={m.managerId}
                  members={members.map((x) => ({ id: x.id, name: nameById.get(x.id) ?? x.fullName }))}
                  departments={departments}
                />
                {!(account && canChangeAccess(currentUser.id, m)) && <span aria-hidden className="hidden xl:block" />}
                {account && canChangeAccess(currentUser.id, m) && (
                  <form action={setUserAccess}>
                    <input type="hidden" name="userId" value={m.id} />
                    <input type="hidden" name="access" value={account.deactivated ? "on" : "off"} />
                    {account.deactivated ? (
                      <button type="submit" className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 hover:bg-zinc-50">
                        Réactiver
                      </button>
                    ) : (
                      <ConfirmButton
                        message={`Retirer l'accès de ${m.fullName} ? Cette personne ne pourra plus se connecter. Ses preuves de formation sont conservées et vous pourrez la réactiver.`}
                        className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
                      >
                        Retirer
                      </ConfirmButton>
                    )}
                  </form>
                )}
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}
