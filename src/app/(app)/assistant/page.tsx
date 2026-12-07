import Link from "next/link";
import { FileText, Sparkles, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/confirm-button";
import { Card, PageHeader } from "@/components/page-header";
import { getKeyHint } from "@/lib/ai/key-store";
import { can } from "@/lib/permissions";
import { requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { deleteDocument } from "./actions";
import { Chat } from "./chat";
import { DocumentForm } from "./document-form";
import { DocumentSearch } from "./search";

export const maxDuration = 120;

export default async function AssistantPage() {
  const user = await requireUser();
  const isAdmin = can(user.role, "organization:manage");
  const active = Boolean(await getKeyHint(user.organization.id));
  const supabase = await createClient();
  const { data: documents } = isAdmin
    ? await supabase.from("knowledge_documents").select("id, title").order("created_at").returns<{ id: string; title: string }[]>()
    : { data: [] as { id: string; title: string }[] };

  return (
    <>
      <PageHeader title="Assistant" description={`${user.organization.name} : les règles de l'entreprise et vos formations, au même endroit.`} />

      {active && (
        <Card className="mb-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-zinc-900">
            <Sparkles className="h-5 w-5 text-violet-600" aria-hidden /> Poser une question
          </h2>
          <Chat />
        </Card>
      )}

      <Card className="mb-8">
        <h2 className="mb-1 text-lg font-semibold text-zinc-900">Chercher dans les documents</h2>
        <p className="mb-4 text-sm text-zinc-600">Recherche par mots, sans IA : les passages trouvés s&apos;affichent tels quels.</p>
        <DocumentSearch />
        {!active && (
          <p className="mt-4 border-t border-zinc-100 pt-4 text-sm text-zinc-600">
            Envie de réponses rédigées ? L&apos;assistant IA est en option.{" "}
            {isAdmin ? (
              <Link href="/settings#ia" className="font-medium underline">
                L&apos;activer
              </Link>
            ) : (
              "Votre administrateur peut l'activer."
            )}
          </p>
        )}
      </Card>

      {isAdmin && (
        <Card>
          <h2 className="text-lg font-semibold text-zinc-900">Documents de référence</h2>
          <p className="mt-1 mb-4 text-sm text-zinc-600">
            Règlement intérieur, extraits de la convention collective, accords, procédures : visibles par tous les salariés. Aucun dossier individuel ni donnée personnelle. Les
            formations publiées sont consultées automatiquement. Si l&apos;IA est activée, seuls les passages utiles à chaque question lui sont envoyés.
          </p>
          <ul className="mb-6 divide-y divide-zinc-100">
            {(documents ?? []).map((doc) => (
              <li key={doc.id} className="flex items-center gap-3 py-2.5 text-sm text-zinc-900">
                <FileText className="h-4 w-4 text-zinc-500" aria-hidden />
                <span className="flex-1">{doc.title}</span>
                <form action={deleteDocument}>
                  <input type="hidden" name="documentId" value={doc.id} />
                  <ConfirmButton message={`Retirer « ${doc.title} » de l'assistant ?`} title="Retirer le document" className="rounded-lg p-2 text-zinc-500 hover:bg-red-50 hover:text-red-700">
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </ConfirmButton>
                </form>
              </li>
            ))}
            {(documents ?? []).length === 0 && <li className="py-2.5 text-sm text-zinc-600">Aucun document pour le moment.</li>}
          </ul>
          <DocumentForm />
        </Card>
      )}
    </>
  );
}
