import { Card, PageHeader } from "@/components/page-header";
import { initials } from "@/lib/branding";
import { formatFamilyFirst, sortByFamilyName } from "@/lib/learner-search";
import { isRole, ROLE_LABELS } from "@/lib/permissions";
import { requireUser } from "@/lib/session";
import { createAdminClient, hasAdminKey } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { ConfirmButton } from "@/components/confirm-button";
import { canChangeAccess, isDeactivated } from "@/lib/users-rules";
import { setUserAccess } from "./actions";
import { InviteForm, RenewLinkForm } from "./user-forms";

export default async function UsersPage() {
  const currentUser = await requireUser("organization:manage");
  const supabase = await createClient();
  // La base ne renvoie que les membres de l'organisme de la personne connectée.
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, last_name, role")
    .returns<{ id: string; full_name: string; last_name: string | null; role: string }[]>();
  const members = sortByFamilyName((data ?? []).map((p) => ({ id: p.id, fullName: p.full_name, lastName: p.last_name, role: p.role })));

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
          <InviteForm courses={courses ?? []} />
        ) : (
          <p className="text-sm text-zinc-700">
            Pour inviter des personnes, ajoutez la variable <code>SUPABASE_SECRET_KEY</code> dans le fichier <code>.env.local</code>{" "}
            (voir le README), puis redémarrez l&apos;application.
          </p>
        )}
      </Card>
      <Card className="p-0">
        <ul className="divide-y divide-zinc-100">
          {members.map((m) => {
            const account = accounts.get(m.id);
            return (
              <li key={m.id} className="flex flex-wrap items-center gap-4 p-4">
                <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--brand)] text-sm font-semibold text-[var(--brand-contrast)]">
                  {initials(m.fullName)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-zinc-900">{formatFamilyFirst(m.fullName, m.lastName)}</span>
                  {account && <span className="block truncate text-sm text-zinc-600">{account.email}</span>}
                </span>
                <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
                  {isRole(m.role) ? ROLE_LABELS[m.role] : m.role}
                </span>
                {account?.deactivated ? (
                  <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-800">Désactivé</span>
                ) : (
                  account && !account.signedIn && (
                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">Jamais connecté</span>
                  )
                )}
                {ready && m.role !== "admin" && !account?.deactivated && <RenewLinkForm userId={m.id} />}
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
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}
