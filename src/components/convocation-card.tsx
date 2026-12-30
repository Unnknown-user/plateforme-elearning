import { Download, Mail } from "lucide-react";
import { acknowledgeConvocation } from "@/app/(app)/learner/actions";
import { Card } from "@/components/page-header";
import { convocationFacts, type Convocation } from "@/lib/convocation";
import { formatDateFr } from "@/lib/tracking";

/** Convocation affichée en tête du parcours : bouton d'accusé de réception tant qu'il n'est pas donné. */
export function ConvocationCard({ convocation }: { convocation: Convocation }) {
  const pdf = (
    <a href={`/api/convocations/${convocation.id}`} className="inline-flex items-center gap-2 text-sm font-medium text-zinc-900 underline">
      <Download className="h-4 w-4" aria-hidden /> Télécharger ma convocation
    </a>
  );
  if (convocation.acknowledgedAt) {
    return (
      <p className="mb-8 flex flex-wrap items-center gap-3 text-sm text-zinc-600">
        Convocation lue le {formatDateFr(convocation.acknowledgedAt)}. {pdf}
      </p>
    );
  }
  return (
    <Card className="mb-8 border-l-4 !border-l-[var(--brand)]">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-zinc-900"><Mail className="h-5 w-5 text-[var(--brand)]" aria-hidden /> Votre convocation</h2>
      <p className="mt-1 text-sm text-zinc-600">Vous êtes inscrit(e) depuis le {formatDateFr(convocation.convokedAt)} à la formation « {convocation.record.courseTitle} ».</p>
      <dl className="mt-3 space-y-1 text-sm">
        {convocationFacts(convocation.record).map(([label, value]) => (
          <div key={label} className="flex flex-wrap gap-2"><dt className="font-medium text-zinc-900">{label} :</dt><dd className="text-zinc-700">{value}</dd></div>
        ))}
      </dl>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <form action={acknowledgeConvocation}>
          <input type="hidden" name="convocationId" value={convocation.id} />
          <button className="rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-medium text-[var(--brand-contrast)] hover:opacity-90">J&apos;en ai pris connaissance</button>
        </form>
        {pdf}
      </div>
    </Card>
  );
}
