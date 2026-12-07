import Link from "next/link";
import { FileText, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/confirm-button";
import { Card, PageHeader } from "@/components/page-header";
import { getKeyHint } from "@/lib/ai/key-store";
import { can } from "@/lib/permissions";
import { requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { deleteDocument } from "./actions";
import { Chat } from "./chat";
import { DocumentForm } from "./document-form";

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
      <PageHeader title="Assistant" description={`Vos questions sur les formations et les règles de ${user.organization.name}.`} />
      <Card className="mb-8">
        {active ? (
          <Chat />
        ) : (
          <p className="text-sm text-zinc-700">
            L&apos;assistant n&apos;est pas encore activé.{" "}
            {isAdmin ? (
              <Link href="/settings#ia" className="font-medium underline">
                Ajouter la clé API dans les paramètres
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
            formations publiées sont consultées automatiquement. Pour un long document, préférez les chapitres utiles : les réponses sont
            meilleures et coûtent moins cher.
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
