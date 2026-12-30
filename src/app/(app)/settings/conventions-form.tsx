"use client";

import { useActionState } from "react";
import { Check, Download } from "lucide-react";
import { Card } from "@/components/page-header";
import { updateExternalClients, type BrandingState } from "./actions";

export function ConventionsForm({ enabled }: { enabled: boolean }) {
  const [state, action, pending] = useActionState<BrandingState, FormData>(updateExternalClients, { status: "idle", message: null });
  return (
    <Card>
      <h2 className="text-lg font-semibold text-zinc-900">Conventions de formation</h2>
      <p className="mt-1 mb-4 text-sm text-zinc-600">
        Une convention est utile si vous formez des clients externes. Former vos propres salariés n&apos;en demande pas.
      </p>
      <a href="/api/convention-template" className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-900 hover:bg-zinc-50">
        <Download className="h-4 w-4" aria-hidden /> Télécharger le modèle à compléter (Word)
      </a>
      <p className="mt-2 text-xs text-zinc-600">Trame indicative : faites-la valider par un juriste avant de la signer.</p>
      <form action={action} className="mt-5 space-y-4 border-t border-zinc-200 pt-4">
        <label className="flex items-start gap-2 text-sm text-zinc-900">
          <input type="checkbox" name="enabled" defaultChecked={enabled} className="mt-0.5 h-4 w-4" />
          <span>Nous formons des clients externes <span className="block text-zinc-600">Affiche l&apos;onglet « Conventions » et les conventions dans les dossiers de preuves.</span></span>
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
