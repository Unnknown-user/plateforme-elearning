"use client";

import { useActionState } from "react";
import { Check, Eye } from "lucide-react";
import { Card } from "@/components/page-header";
import { CERT_FOOTER_MAX, CERT_INTRO_MAX, CERT_TITLE_MAX, DEFAULT_CERT_TITLE, type CertificateSettings } from "@/lib/certificate-rules";
import { updateCertificate, type BrandingState } from "./actions";

const fieldClass = "mt-1 w-full rounded-lg border border-zinc-400 bg-white p-2.5 text-zinc-900";
const optional = <span className="font-normal text-zinc-600">(facultatif)</span>;

/** Modèle d'attestation : textes, temps de connexion, image de signature. */
export function CertificateForm({ settings }: { settings: CertificateSettings }) {
  const [state, action, pending] = useActionState<BrandingState, FormData>(updateCertificate, { status: "idle", message: null });
  return (
    <Card>
      <h2 className="text-lg font-semibold text-zinc-900">Modèle d&apos;attestation</h2>
      <p className="mt-1 mb-4 text-sm text-zinc-600">
        Les changements valent pour les attestations à venir : celles déjà inscrites au registre ne changent pas.
      </p>
      <form action={action} className="space-y-4">
        <label className="block text-sm font-medium text-zinc-900">
          Titre {optional}
          <input name="title" defaultValue={settings.title ?? ""} maxLength={CERT_TITLE_MAX} placeholder={DEFAULT_CERT_TITLE} className={fieldClass} />
        </label>
        <label className="block text-sm font-medium text-zinc-900">
          Phrase d&apos;introduction {optional}
          <input name="intro" defaultValue={settings.intro ?? ""} maxLength={CERT_INTRO_MAX} placeholder="Nom de votre organisme atteste que" className={fieldClass} />
        </label>
        <label className="block text-sm font-medium text-zinc-900">
          Pied de page {optional}
          <textarea name="footer" defaultValue={settings.footer ?? ""} maxLength={CERT_FOOTER_MAX} rows={2} placeholder="Adresse et mentions de votre organisme" className={fieldClass} />
        </label>
        <label className="flex items-center gap-2 text-sm text-zinc-900">
          <input type="checkbox" name="showTime" defaultChecked={settings.showTime} className="h-4 w-4" /> Afficher le temps de connexion enregistré
        </label>
        <label className="block text-sm font-medium text-zinc-900">
          Image de signature <span className="font-normal text-zinc-600">(facultatif : PNG ou JPEG, 1 Mo maximum)</span>
          <input type="file" name="signature" accept="image/png,image/jpeg" className={`${fieldClass} text-sm`} />
        </label>
        {settings.signaturePath && (
          <label className="flex items-center gap-2 text-sm text-zinc-900">
            <input type="checkbox" name="removeSignature" className="h-4 w-4" /> Une signature est enregistrée. La retirer
          </label>
        )}
        {state.message && (
          <p role={state.status === "error" ? "alert" : "status"} className={`flex items-center gap-2 text-sm ${state.status === "error" ? "text-red-700" : "text-green-700"}`}>
            {state.status === "success" && <Check className="h-4 w-4" aria-hidden />}
            {state.message}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={pending} className="rounded-lg bg-[var(--brand)] px-5 py-2.5 font-medium text-[var(--brand-contrast)] disabled:opacity-60">
            {pending ? "Enregistrement…" : "Enregistrer"}
          </button>
          <a href="/api/attestation-preview" className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-900 hover:bg-zinc-50">
            <Eye className="h-4 w-4" aria-hidden /> Télécharger un exemple
          </a>
        </div>
      </form>
    </Card>
  );
}
