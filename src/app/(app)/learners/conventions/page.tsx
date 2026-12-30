import { Download } from "lucide-react";
import { ConfirmButton } from "@/components/confirm-button";
import { Card } from "@/components/page-header";
import Link from "next/link";
import { loadConventions, trainsExternalClients } from "@/lib/conventions";
import { listCourses } from "@/lib/courses";
import { formatFamilyFirst } from "@/lib/learner-search";
import { requireUser } from "@/lib/session";
import { formatDateFr } from "@/lib/tracking";
import { loadTracking } from "@/lib/tracking-data";
import { deleteConvention } from "./actions";
import { ConventionForm } from "./convention-form";

// Conventions signées (administrateur).
export default async function ConventionsPage() {
  const user = await requireUser("organization:manage");
  if (!(await trainsExternalClients(user.organization.id))) {
    return (
      <Card>
        <p className="text-sm text-zinc-700">
          Les conventions sont désactivées. Vous pouvez les activer dans les <Link href="/settings" className="font-medium underline">paramètres de l&apos;organisme</Link>.
        </p>
      </Card>
    );
  }
  const [{ available, items }, courses, { learners }] = await Promise.all([loadConventions(), listCourses(), loadTracking()]);
  const names = new Map(learners.map((l) => [l.id, formatFamilyFirst(l.fullName, l.lastName)]));

  if (!available) return <Card><p className="text-sm text-zinc-700">Les conventions ne sont pas encore activées sur cette plateforme (migration 0028).</p></Card>;

  return (
    <>
      <p className="mb-4 text-sm text-zinc-600">Documents signés avec vos clients, rattachés à un parcours. Visibles par l&apos;administrateur seulement.</p>
      <ConventionForm courses={courses.map(({ id, title }) => ({ id, title }))} learners={[...names].map(([id, name]) => ({ id, name }))} />
      {items.length === 0 ? (
        <Card><p className="text-sm text-zinc-700">Aucune convention déposée.</p></Card>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-600">
              <tr><th className="p-3 font-medium">Intitulé</th><th className="p-3 font-medium">Parcours</th><th className="p-3 font-medium">Signée le</th><th className="p-3 font-medium">Personnes</th><th className="p-3 font-medium"><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id} className="border-b border-zinc-100 last:border-0">
                  <td className="p-3 font-medium text-zinc-900">{c.title}</td>
                  <td className="p-3">{c.courseTitle}</td>
                  <td className="whitespace-nowrap p-3">{c.signedOn ? formatDateFr(c.signedOn) : "—"}</td>
                  <td className="p-3">{c.learnerIds.length === 0 ? "Tous les inscrits" : c.learnerIds.map((id) => names.get(id) ?? "Compte supprimé").join(", ")}</td>
                  <td className="p-3">
                    <div className="flex items-center justify-end gap-3">
                      <a href={`/api/conventions/${c.id}`} className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-zinc-300 bg-white px-3 py-1.5 font-medium text-zinc-900 hover:bg-zinc-50">
                        <Download className="h-4 w-4" aria-hidden /> Télécharger
                      </a>
                      <form action={deleteConvention}>
                        <input type="hidden" name="conventionId" value={c.id} />
                        <ConfirmButton message="Supprimer cette convention et son fichier ? Cette action est définitive." className="text-sm font-medium text-red-700 underline">
                          Supprimer
                        </ConfirmButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
