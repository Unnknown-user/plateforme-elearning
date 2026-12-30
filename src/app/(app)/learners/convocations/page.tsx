import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { Card, PageHeader } from "@/components/page-header";
import { convocationName } from "@/lib/convocation";
import { loadConvocations } from "@/lib/convocations";
import { requireUser } from "@/lib/session";
import { formatDateFr } from "@/lib/tracking";
import { ConvocationTable } from "./convocation-table";

// Convocations envoyées aux apprenants et accusés de réception.
export default async function ConvocationsPage() {
  await requireUser("learners:view");
  const { available, items } = await loadConvocations();
  const waiting = items.filter((c) => !c.acknowledgedAt).length;

  return (
    <>
      <Link href="/learners" className="mb-4 inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-900">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Apprenants et suivi
      </Link>
      <PageHeader title="Convocations" description="Créées à l'inscription à un parcours publié. L'apprenant confirme lui-même la réception." />
      {!available ? (
        <Card><p className="text-sm text-zinc-700">Les convocations ne sont pas encore activées sur cette plateforme (migration 0027).</p></Card>
      ) : items.length === 0 ? (
        <Card><p className="text-sm text-zinc-700">Aucune convocation pour l&apos;instant.</p></Card>
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center gap-4">
            <a href="/api/exports/convocations" className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2.5 text-sm font-medium text-[var(--brand-contrast)] hover:opacity-90">
              <Download className="h-4 w-4" aria-hidden /> Exporter toutes les convocations (CSV)
            </a>
            <span className="text-sm text-zinc-600">{waiting} en attente de confirmation</span>
          </div>
          <ConvocationTable
            lines={items.map((c) => ({
              id: c.id,
              name: convocationName(c.record),
              courseTitle: c.record.courseTitle,
              convokedOn: formatDateFr(c.convokedAt),
              acknowledgedOn: c.acknowledgedAt ? formatDateFr(c.acknowledgedAt) : null,
            }))}
          />
        </>
      )}
    </>
  );
}
