import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { Card, PageHeader } from "@/components/page-header";
import { loadSyncedRegister } from "@/lib/attestation-register";
import { requireUser } from "@/lib/session";
import { formatDateFr } from "@/lib/tracking";
import { RegisterTable } from "./register-table";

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
              <Download className="h-4 w-4" aria-hidden /> Exporter tout le registre (CSV)
            </a>
          </div>
          <RegisterTable
            lines={entries.map((e) => ({
              number: e.number,
              completedOn: formatDateFr(e.record.completedAt),
              issuedOn: formatDateFr(e.issuedAt),
              name: e.record.learnerName,
              courseTitle: e.record.courseTitle,
            }))}
          />
        </>
      )}
    </>
  );
}
