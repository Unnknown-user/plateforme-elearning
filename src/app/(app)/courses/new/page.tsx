import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Card, PageHeader } from "@/components/page-header";
import { getKeyHint } from "@/lib/ai/key-store";
import { can } from "@/lib/permissions";
import { requireUser } from "@/lib/session";
import { ImportDocument } from "./import-document";
import { NewCourseForm } from "./new-course-form";

// La génération par IA peut durer une à deux minutes.
export const maxDuration = 300;

export default async function NewCoursePage() {
  const user = await requireUser("course:manage");
  const hint = await getKeyHint(user.organization.id);

  return (
    <>
      <Link href="/courses" className="mb-4 inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-900">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Tous les parcours
      </Link>
      <PageHeader title="Nouveau parcours" description="Partez d'un document avec l'IA, ou commencez à la main." />
      <Card className="mb-8 max-w-2xl">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-zinc-900">
          <Sparkles className="h-5 w-5 text-violet-600" aria-hidden /> Partir d&apos;un document
        </h2>
        <p className="mb-4 text-sm text-zinc-600">Importez une procédure ou un support : l&apos;IA en tire une base de formation (objectifs, modules, quiz) que vous relisez et corrigez avant de publier.</p>
        {hint ? (
          <ImportDocument />
        ) : (
          <p className="text-sm text-zinc-700">
            Pour activer l&apos;IA, une clé API Anthropic de votre organisme est nécessaire.{" "}
            {can(user.role, "organization:manage") ? (
              <Link href="/settings#ia" className="font-medium underline">
                L&apos;ajouter dans les paramètres
              </Link>
            ) : (
              "Demandez à votre administrateur de l'ajouter."
            )}
          </p>
        )}
      </Card>
      <h2 className="mb-3 text-lg font-semibold text-zinc-900">À la main</h2>
      <NewCourseForm />
    </>
  );
}
