"use client";

import { useActionState } from "react";
import { Check } from "lucide-react";
import { Card } from "@/components/page-header";
import { SLUG_MAX, WELCOME_TEXT_MAX, WELCOME_TITLE_MAX } from "@/lib/white-label-rules";
import { updateWelcome, type BrandingState } from "./actions";

const fieldClass = "mt-1 w-full rounded-lg border border-zinc-400 bg-white p-2.5 text-zinc-900";

/** Adresse de connexion de l'organisme et message d'accueil (affiché avant la connexion et sur l'accueil de chaque personne). */
export function WelcomeForm({ slug, title, text }: { slug: string | null; title: string | null; text: string | null }) {
  const [state, action, pending] = useActionState<BrandingState, FormData>(updateWelcome, { status: "idle", message: null });
  return (
    <Card>
      <h2 className="text-lg font-semibold text-zinc-900">Page de connexion et message d&apos;accueil</h2>
      <p className="mt-1 mb-4 text-sm text-zinc-600">
        Vos équipes se connectent depuis une adresse à votre image (votre nom, votre logo, vos couleurs). Le message est aussi affiché sur
        l&apos;accueil de chaque personne. Il est visible avant la connexion : n&apos;y mettez rien de confidentiel.
      </p>
      <form action={action} className="space-y-4">
        <label className="block text-sm font-medium text-zinc-900">
          Identifiant de votre adresse <span className="font-normal text-zinc-600">(lettres sans accent, chiffres et tirets)</span>
          <span className="mt-1 flex items-center gap-2">
            <span className="text-sm text-zinc-600">…/login/</span>
            <input name="slug" defaultValue={slug ?? ""} maxLength={SLUG_MAX} placeholder="mon-organisme" className={`${fieldClass} !mt-0`} />
          </span>
          {slug && (
            <a href={`/login/${slug}`} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm font-medium underline">
              Voir ma page de connexion
            </a>
          )}
        </label>
        <label className="block text-sm font-medium text-zinc-900">
          Titre d&apos;accueil <span className="font-normal text-zinc-600">(facultatif)</span>
          <input name="welcomeTitle" defaultValue={title ?? ""} maxLength={WELCOME_TITLE_MAX} placeholder="Bienvenue dans votre espace de formation" className={fieldClass} />
        </label>
        <label className="block text-sm font-medium text-zinc-900">
          Message d&apos;accueil <span className="font-normal text-zinc-600">(facultatif)</span>
          <textarea name="welcomeText" defaultValue={text ?? ""} maxLength={WELCOME_TEXT_MAX} rows={3} className={fieldClass} />
        </label>
        {state.message && (
          <p role={state.status === "error" ? "alert" : "status"} className={`flex items-center gap-2 text-sm ${state.status === "error" ? "text-red-700" : "text-green-700"}`}>
            {state.status === "success" && <Check className="h-4 w-4" aria-hidden />}
            {state.message}
          </p>
        )}
        <button type="submit" disabled={pending} className="rounded-lg bg-[var(--brand)] px-5 py-2.5 font-medium text-[var(--brand-contrast)] disabled:opacity-60">
          {pending ? "Enregistrement…" : "Enregistrer"}
        </button>
      </form>
    </Card>
  );
}
