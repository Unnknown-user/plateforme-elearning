import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download } from "lucide-react";
import { TrackingBadge } from "@/components/course-ui";
import { Card } from "@/components/page-header";
import { loadRegister } from "@/lib/attestation-register";
import { conventionsFor } from "@/lib/convention-rules";
import { loadConventions, trainsExternalClients } from "@/lib/conventions";
import { loadConvocations } from "@/lib/convocations";
import { formatFamilyFirst } from "@/lib/learner-search";
import { can } from "@/lib/permissions";
import { requireUser } from "@/lib/session";
import { formatDateFr, formatSeconds } from "@/lib/tracking";
import { loadTracking } from "@/lib/tracking-data";

const link = "inline-flex items-center gap-1.5 font-medium text-zinc-900 underline";

function Proof({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-t border-zinc-100 py-3 sm:grid-cols-[10rem_1fr]">
      <dt className="text-sm font-medium text-zinc-900">{label}</dt>
      <dd className="space-y-1 text-sm text-zinc-700">{children}</dd>
    </div>
  );
}

// Dossier de preuves d'une personne : une carte par parcours. Les réponses aux évaluations n'y figurent pas (anonymes).
export default async function DossierPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser("learners:view");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const isAdmin = can(user.role, "organization:manage");

  const data = await loadTracking({ learnerId: id });
  const learner = data.learners[0];
  if (!learner) notFound();
  const showConventions = isAdmin && (await trainsExternalClients(user.organization.id));
  const [convocations, register, conventions] = await Promise.all([
    loadConvocations({ learnerId: id }),
    isAdmin ? loadRegister() : null,
    showConventions ? loadConventions() : null,
  ]);
  const attestations = (register?.entries ?? []).filter((e) => e.learnerId === id);

  // Un parcours retiré garde ses preuves : on réunit les inscriptions, les convocations et le registre.
  const titles = new Map<string, string>();
  attestations.forEach((a) => titles.set(a.courseId, a.record.courseTitle));
  convocations.items.forEach((c) => titles.set(c.courseId, c.record.courseTitle));
  data.rows.forEach((r) => titles.set(r.course.id, r.course.title));
  const courses = [...titles].sort((a, b) => a[1].localeCompare(b[1], "fr"));

  return (
    <>
      <Link href="/learners" className="mb-4 inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-900">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Retour au suivi
      </Link>
      <h2 className="mb-4 text-2xl font-semibold text-zinc-900">Dossier de {formatFamilyFirst(learner.fullName, learner.lastName)}</h2>
      {courses.length === 0 && <Card><p className="text-sm text-zinc-700">Aucun parcours pour cette personne.</p></Card>}
      <div className="space-y-4">
        {courses.map(([courseId, title]) => {
          const row = data.rows.find((r) => r.course.id === courseId);
          const convocation = convocations.items.find((c) => c.courseId === courseId);
          const attestation = attestations.find((a) => a.courseId === courseId);
          const signed = conventionsFor(conventions?.items ?? [], courseId, id);
          const attempts = data.attempts.filter((a) => row?.course.quizzes.some((q) => q.id === a.quizId));
          return (
            <Card key={courseId}>
              <h3 className="mb-3 text-lg font-semibold text-zinc-900">{title}</h3>
              <dl>
                {showConventions && (
                  <Proof label="Convention">
                    {signed.length === 0 ? <span className="text-zinc-500">Aucune convention déposée</span> : signed.map((c) => (
                      <p key={c.id}>{c.title}{c.signedOn ? `, signée le ${formatDateFr(c.signedOn)}` : ""} · <a href={`/api/conventions/${c.id}`} className={link}><Download className="h-4 w-4" aria-hidden /> Télécharger</a></p>
                    ))}
                  </Proof>
                )}
                <Proof label="Convocation">
                  {convocation ? (
                    <p>
                      Émise le {formatDateFr(convocation.convokedAt)} · {convocation.acknowledgedAt ? `réception confirmée le ${formatDateFr(convocation.acknowledgedAt)}` : "réception non confirmée"} ·{" "}
                      <a href={`/api/convocations/${convocation.id}`} className={link}><Download className="h-4 w-4" aria-hidden /> Télécharger</a>
                    </p>
                  ) : <span className="text-zinc-500">Aucune convocation</span>}
                </Proof>
                <Proof label="Suivi">
                  {row ? (
                    <p className="flex flex-wrap items-center gap-2">
                      <TrackingBadge status={row.tracking.status} /> {row.tracking.percent} % · temps de connexion {formatSeconds(row.tracking.timeSeconds)} · dernière activité {formatDateFr(row.tracking.lastActivityAt)}
                    </p>
                  ) : <span className="text-zinc-500">Plus inscrit à ce parcours, ou parcours retiré</span>}
                </Proof>
                <Proof label="Évaluation des acquis">
                  {!row || row.course.quizzes.length === 0 ? <span className="text-zinc-500">Pas de quiz à afficher</span> : row.course.quizzes.map((q) => {
                    const mine = attempts.filter((a) => a.quizId === q.id);
                    return <p key={q.id}>{q.title} : {mine.length === 0 ? "non passé" : `meilleur score ${Math.max(...mine.map((a) => a.scorePercent))} %, ${mine.length} tentative${mine.length > 1 ? "s" : ""}, ${mine.some((a) => a.passed) ? "réussi" : "non réussi"}`}</p>;
                  })}
                </Proof>
                <Proof label="Attestation">
                  {attestation ? (
                    <p>N° {attestation.number} · <a href={`/api/attestations/${attestation.number}`} className={link}><Download className="h-4 w-4" aria-hidden /> Télécharger</a></p>
                  ) : row?.tracking.status === "completed" ? (
                    <p><a href={`/api/attestation/${courseId}?learner=${id}`} className={link}><Download className="h-4 w-4" aria-hidden /> Télécharger</a></p>
                  ) : <span className="text-zinc-500">Disponible quand le parcours est terminé</span>}
                </Proof>
              </dl>
            </Card>
          );
        })}
      </div>
    </>
  );
}
