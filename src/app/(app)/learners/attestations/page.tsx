import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { Card, PageHeader } from "@/components/page-header";
import { loadSyncedRegister } from "@/lib/attestation-register";
import { requireUser } from "@/lib/session";
import { formatDateFr } from "@/lib/tracking";

// Registre numéroté des attestations émises (administrateur).
export default async function AttestationRegisterPage() {
  const user = await requireUser("organization:manage");
  const { available, entries } = await loadSyncedRegister(user.organization);

  return (
    <>
      <Link href="/learners" className="mb-4 inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-900">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Apprenants et suivi
      </Link>
      <PageHeader title="Registre des attestations" description="Chaque parcours terminé reçoit un numéro d'attestation définitif. Le registre ne se modifie pas." />
      {!available ? (
        <Card><p className="text-sm text-zinc-700">Le registre n&apos;est pas encore activé sur cette plateforme (migration 0025).</p></Card>
      ) : entries.length === 0 ? (
        <Card><p className="text-sm text-zinc-700">Aucune attestation pour l&apos;instant : une ligne est ajoutée dès qu&apos;un parcours est terminé.</p></Card>
      ) : (
        <>
          <div className="mb-6">
            <a href="/api/exports/attestations" className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2.5 text-sm font-medium text-[var(--brand-contrast)] hover:opacity-90">
              <Download className="h-4 w-4" aria-hidden /> Exporter le registre (CSV)
            </a>
          </div>
          <Card className="overflow-x-auto p-0">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-600">
                <tr><th className="p-3 font-medium">Numéro</th><th className="p-3 font-medium">Terminé le</th><th className="p-3 font-medium">Inscrite le</th><th className="p-3 font-medium">Personne</th><th className="p-3 font-medium">Parcours</th><th className="p-3 font-medium"><span className="sr-only">Attestation</span></th></tr>
              </thead>
              <tbody>
                {entries.map((e) => (
                  <tr key={e.number} className="border-b border-zinc-100 last:border-0">
                    <td className="whitespace-nowrap p-3 font-mono text-zinc-900">{e.number}</td>
                    <td className="whitespace-nowrap p-3">{formatDateFr(e.record.completedAt)}</td>
                    <td className="whitespace-nowrap p-3">{formatDateFr(e.issuedAt)}</td>
                    <td className="p-3 text-zinc-900">{e.record.learnerName}</td>
                    <td className="p-3">{e.record.courseTitle}</td>
                    <td className="p-3 text-right">
                      <a href={`/api/attestations/${e.number}`} className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-zinc-300 bg-white px-3 py-1.5 font-medium text-zinc-900 hover:bg-zinc-50">
                        <Download className="h-4 w-4" aria-hidden /> Télécharger
                        <span className="sr-only">l&apos;attestation {e.number}</span>
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </>
  );
}
