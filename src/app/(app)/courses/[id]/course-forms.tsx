"use client";

import { useActionState, useRef, useState } from "react";
import { Check, Lock, Pencil, Plus } from "lucide-react";
import type { ContentRow } from "@/lib/courses";
import { addContent, addModule, renameModule, updateContent, updateCourse, type FormState } from "../actions";

const field = "mt-1 w-full rounded-lg border border-zinc-400 bg-white p-2 text-sm text-zinc-900";
const button =
  "inline-flex items-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-medium text-[var(--brand-contrast)] disabled:opacity-60";

export function AddModuleForm({ courseId }: { courseId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<FormState, FormData>(async (prev, data) => {
    const result = await addModule(prev, data);
    if (!result.error) formRef.current?.reset();
    return result;
  }, { error: null });

  return (
    <form ref={formRef} action={action} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="courseId" value={courseId} />
      <label className="min-w-64 flex-1 text-sm font-medium text-zinc-900">
        Nouveau module
        <input name="title" required maxLength={120} placeholder="Ex. : Les fondamentaux" className={field} />
      </label>
      <button type="submit" disabled={pending} className={button}>
        <Plus className="h-4 w-4" aria-hidden /> Ajouter le module
      </button>
      {state.error && (
        <p role="alert" className="w-full text-sm text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}

const supportEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "contact@exemple.fr";

export function AddContentForm({ courseId, moduleId, videoUpload }: { courseId: string; moduleId: string; videoUpload: boolean }) {
  const formRef = useRef<HTMLFormElement>(null);
  const noticeRef = useRef<HTMLDialogElement>(null);
  const [type, setType] = useState<"text" | "video" | "pdf" | "image" | "video_file">("text");
  // Le dépôt de fichiers vidéo est une option : sans elle, on explique comment l'obtenir et on garde le type précédent.
  const chooseType = (next: typeof type) => {
    if (next === "video_file" && !videoUpload) {
      noticeRef.current?.showModal();
      return;
    }
    setType(next);
  };
  const [state, action, pending] = useActionState<FormState, FormData>(async (prev, data) => {
    const result = await addContent(prev, data);
    if (!result.error) formRef.current?.reset();
    return result;
  }, { error: null });

  return (
    <details className="rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-3">
      <summary className="cursor-pointer text-sm font-medium text-zinc-900">Ajouter un contenu</summary>
      <form ref={formRef} action={action} className="mt-3 space-y-3">
        <input type="hidden" name="courseId" value={courseId} />
        <input type="hidden" name="moduleId" value={moduleId} />
        <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
          <label className="text-sm font-medium text-zinc-900">
            Type
            <select
              name="type"
              value={type}
              onChange={(e) => chooseType(e.target.value as typeof type)}
              className={field}
            >
              <option value="text">Texte</option>
              <option value="video">Vidéo (lien)</option>
              <option value="video_file">{videoUpload ? "Vidéo (fichier)" : "Vidéo (fichier) — option"}</option>
              <option value="pdf">Document PDF</option>
              <option value="image">Image</option>
            </select>
          </label>
          <label className="text-sm font-medium text-zinc-900">
            Titre
            <input name="title" required maxLength={120} className={field} />
          </label>
        </div>

        {type === "text" && (
          <label className="block text-sm font-medium text-zinc-900">
            Texte <span className="font-normal text-zinc-600">(une ligne vide sépare les paragraphes)</span>
            <textarea name="body" rows={5} maxLength={20000} className={field} />
          </label>
        )}
        {type === "video" && (
          <label className="block text-sm font-medium text-zinc-900">
            Lien YouTube ou Vimeo
            <input name="url" type="url" placeholder="https://www.youtube.com/watch?v=…" className={field} />
          </label>
        )}
        {type === "video_file" && (
          <p role="status" className="rounded-lg bg-indigo-50 p-3 text-sm text-indigo-950">
            L&apos;option est activée pour votre organisme. Le dépôt de fichiers vidéo arrive prochainement ; en attendant, utilisez « Vidéo (lien) ».
          </p>
        )}
        {type === "image" && (
          <>
            <label className="block text-sm font-medium text-zinc-900">
              Image <span className="font-normal text-zinc-600">(PNG, JPEG ou WebP, 5 Mo maximum)</span>
              <input name="file" type="file" accept="image/png,image/jpeg,image/webp" className={field} />
            </label>
            <label className="block text-sm font-medium text-zinc-900">
              Description de l&apos;image <span className="font-normal text-zinc-600">(facultatif, lue par les lecteurs d&apos;écran)</span>
              <input name="body" maxLength={200} className={field} />
            </label>
          </>
        )}
        {type === "pdf" && (
          <label className="block text-sm font-medium text-zinc-900">
            Fichier PDF <span className="font-normal text-zinc-600">(10 Mo maximum)</span>
            <input name="file" type="file" accept="application/pdf" className={field} />
          </label>
        )}

        {state.error && (
          <p role="alert" className="text-sm text-red-700">
            {state.error}
          </p>
        )}
        <button type="submit" disabled={pending || type === "video_file"} className={button}>
          {pending ? "Ajout…" : "Ajouter"}
        </button>
      </form>
      <dialog
        ref={noticeRef}
        aria-labelledby="video-option-title"
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl p-0 shadow-xl backdrop:bg-black/40"
      >
        <div className="space-y-4 p-6">
          <h2 id="video-option-title" className="flex items-center gap-2 text-lg font-semibold text-zinc-900">
            <Lock className="h-5 w-5 text-zinc-500" aria-hidden /> Option non activée
          </h2>
          <p className="text-sm leading-relaxed text-zinc-700">
            Le dépôt de fichiers vidéo est une option. Elle doit être activée lors de la mise en place de votre plateforme. Pour l&apos;obtenir, rapprochez-vous du
            service client.
          </p>
          <p className="text-sm text-zinc-700">
            En attendant, vous pouvez ajouter une vidéo par un lien YouTube ou Vimeo (« Vidéo (lien) »).
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            <a
              href={`mailto:${supportEmail}?subject=${encodeURIComponent("Activation de l'option dépôt de vidéos")}`}
              className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
            >
              Contacter le service client
            </a>
            <button type="button" onClick={() => noticeRef.current?.close()} className={button}>
              J&apos;ai compris
            </button>
          </div>
        </div>
      </dialog>
    </details>
  );
}

export function RenameModuleForm({ courseId, moduleId, title }: { courseId: string; moduleId: string; title: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(renameModule, { error: null });
  return (
    <details className="relative">
      <summary
        title="Renommer le module"
        aria-label="Renommer le module"
        className="cursor-pointer list-none rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
      >
        <Pencil className="h-4 w-4" aria-hidden />
      </summary>
      <form
        action={action}
        className="absolute right-0 z-10 mt-1 w-72 space-y-2 rounded-lg border border-zinc-200 bg-white p-3 shadow-lg"
      >
        <input type="hidden" name="courseId" value={courseId} />
        <input type="hidden" name="moduleId" value={moduleId} />
        <label className="block text-sm font-medium text-zinc-900">
          Titre du module
          <input name="title" defaultValue={title} key={title} required maxLength={120} className={field} />
        </label>
        {state.error && (
          <p role="alert" className="text-sm text-red-700">
            {state.error}
          </p>
        )}
        <button type="submit" disabled={pending} className={button}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </button>
      </form>
    </details>
  );
}

export function EditContentForm({ courseId, content }: { courseId: string; content: ContentRow }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateContent, { error: null });
  return (
    <details className="rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-3">
      <summary className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-zinc-900">
        <Pencil className="h-4 w-4" aria-hidden /> Modifier ce contenu
      </summary>
      <form action={action} className="mt-3 space-y-3">
        <input type="hidden" name="courseId" value={courseId} />
        <input type="hidden" name="contentId" value={content.id} />
        <label className="block text-sm font-medium text-zinc-900">
          Titre
          <input name="title" defaultValue={content.title} key={content.title} required maxLength={120} className={field} />
        </label>
        {content.type === "image" && (
          <label className="block text-sm font-medium text-zinc-900">
            Description de l&apos;image <span className="font-normal text-zinc-600">(facultatif)</span>
            <input name="body" defaultValue={content.body ?? ""} key={content.body} maxLength={200} className={field} />
          </label>
        )}
        {content.type === "text" && (
          <label className="block text-sm font-medium text-zinc-900">
            Texte
            <textarea
              name="body"
              defaultValue={content.body ?? ""}
              key={content.body}
              rows={8}
              maxLength={20000}
              className={field}
            />
          </label>
        )}
        {content.type === "video" && (
          <label className="block text-sm font-medium text-zinc-900">
            Lien YouTube ou Vimeo
            <input name="url" type="url" defaultValue={content.url ?? ""} key={content.url} className={field} />
          </label>
        )}
        {content.type === "pdf" && (
          <p className="text-sm text-zinc-600">Pour remplacer le fichier, supprimez ce contenu puis ajoutez le nouveau PDF.</p>
        )}
        {state.error && (
          <p role="alert" className="text-sm text-red-700">
            {state.error}
          </p>
        )}
        {state.saved && !state.error && (
          <p role="status" className="flex items-center gap-2 text-sm text-green-700">
            <Check className="h-4 w-4" aria-hidden /> Modifications enregistrées.
          </p>
        )}
        <button type="submit" disabled={pending} className={button}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </button>
      </form>
    </details>
  );
}

export function EditCourseForm({
  course,
  hasCover,
}: {
  course: { id: string; title: string; description: string; objectives: string; duration_minutes: number; due_days: number | null };
  hasCover: boolean;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateCourse, { error: null });
  return (
    <details className="mb-6 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
      <summary className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-zinc-900">
        <Pencil className="h-4 w-4" aria-hidden /> Modifier les informations du parcours
      </summary>
      <form action={action} className="mt-4 space-y-4">
        <input type="hidden" name="courseId" value={course.id} />
        <label className="block text-sm font-medium text-zinc-900">
          Titre
          <input name="title" defaultValue={course.title} key={course.title} required maxLength={120} className={field} />
        </label>
        <label className="block text-sm font-medium text-zinc-900">
          Description
          <textarea
            name="description"
            defaultValue={course.description}
            key={course.description}
            rows={3}
            maxLength={2000}
            className={field}
          />
        </label>
        <label className="block text-sm font-medium text-zinc-900">
          Objectifs pédagogiques <span className="font-normal text-zinc-600">(un par ligne)</span>
          <textarea
            name="objectives"
            defaultValue={course.objectives}
            key={course.objectives}
            rows={4}
            maxLength={2000}
            className={field}
          />
        </label>
        <label className="block text-sm font-medium text-zinc-900">
          Durée estimée <span className="font-normal text-zinc-600">(en minutes)</span>
          <input
            name="duration"
            type="number"
            min={0}
            max={100000}
            step={1}
            defaultValue={course.duration_minutes || ""}
            key={course.duration_minutes}
            className={`${field} max-w-40`}
          />
        </label>
        <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
          <label className="block text-sm font-medium text-zinc-900">
            Image de couverture <span className="font-normal text-zinc-600">(facultatif : PNG, JPEG ou WebP, 5 Mo maximum)</span>
            <input name="cover" type="file" accept="image/png,image/jpeg,image/webp" className={field} />
          </label>
          {hasCover && (
            <label className="mt-2 flex items-center gap-2 text-sm text-zinc-700">
              <input type="checkbox" name="removeCover" className="h-4 w-4" /> Retirer l&apos;image actuelle
            </label>
          )}
        </div>
        <label className="block text-sm font-medium text-zinc-900">
          Délai pour terminer <span className="font-normal text-zinc-600">(en jours, facultatif)</span>
          <input name="dueDays" type="number" min={1} max={730} step={1} defaultValue={course.due_days ?? ""} key={course.due_days} className={`${field} max-w-40`} />
          <span className="mt-1 block font-normal text-zinc-600">
            Compté depuis l&apos;inscription de chaque personne (ou depuis aujourd&apos;hui pour les personnes déjà inscrites). Vide : pas de date limite.
          </span>
        </label>
        {state.error && (
          <p role="alert" className="text-sm text-red-700">
            {state.error}
          </p>
        )}
        {state.saved && !state.error && (
          <p role="status" className="flex items-center gap-2 text-sm text-green-700">
            <Check className="h-4 w-4" aria-hidden /> Modifications enregistrées.
          </p>
        )}
        <button type="submit" disabled={pending} className={button}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </button>
      </form>
    </details>
  );
}
