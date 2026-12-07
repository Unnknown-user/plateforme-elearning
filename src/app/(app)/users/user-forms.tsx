"use client";

import { useActionState, useState } from "react";
import { Check, Copy, KeyRound, UserPlus } from "lucide-react";
import { inviteUser, renewLink, type InviteState } from "./actions";

const field = "mt-1 w-full rounded-lg border border-zinc-400 bg-white p-2.5 text-sm text-zinc-900";
const initial: InviteState = { error: null, link: null, name: null };

function LinkResult({ state }: { state: InviteState }) {
  const [copied, setCopied] = useState<string | null>(null);
  if (state.error) {
    return (
      <p role="alert" className="text-sm text-red-700">
        {state.error}
      </p>
    );
  }
  if (!state.link) return null;
  return (
    <div role="status" className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-left">
      <p className="text-sm font-medium text-emerald-900">
        Lien prêt pour {state.name}. Copiez-le et envoyez-le à cette personne : il ne sert qu&apos;une fois et expire.
      </p>
      <div className="flex flex-wrap gap-2">
        <input readOnly value={state.link} aria-label="Lien d'invitation" onFocus={(e) => e.target.select()} className={`${field} mt-0 min-w-0 flex-1`} />
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(state.link!).then(() => setCopied(state.link))}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white"
        >
          {copied === state.link ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
          {copied === state.link ? "Copié" : "Copier"}
        </button>
      </div>
    </div>
  );
}

export function InviteForm() {
  const [state, action, pending] = useActionState<InviteState, FormData>(inviteUser, initial);
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-zinc-900">
          Prénom
          <input name="firstName" required maxLength={60} className={field} />
        </label>
        <label className="text-sm font-medium text-zinc-900">
          Nom
          <input name="lastName" required maxLength={60} className={field} />
        </label>
        <label className="text-sm font-medium text-zinc-900">
          E-mail
          <input name="email" type="email" required maxLength={254} className={field} />
        </label>
        <label className="text-sm font-medium text-zinc-900">
          Rôle
          <select name="role" defaultValue="learner" className={field}>
            <option value="learner">Apprenant</option>
            <option value="trainer">Formateur</option>
          </select>
        </label>
      </div>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand)] px-5 py-2.5 text-sm font-medium text-[var(--brand-contrast)] disabled:opacity-60"
      >
        <UserPlus className="h-4 w-4" aria-hidden /> {pending ? "Création…" : "Créer le lien d'invitation"}
      </button>
      <LinkResult state={state} />
    </form>
  );
}

export function RenewLinkForm({ userId }: { userId: string }) {
  const [state, action, pending] = useActionState<InviteState, FormData>(renewLink, initial);
  return (
    <form action={action} className="space-y-2 text-right">
      <input type="hidden" name="userId" value={userId} />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 hover:bg-zinc-50 disabled:opacity-60"
      >
        <KeyRound className="h-4 w-4" aria-hidden /> Nouveau lien
      </button>
      <LinkResult state={state} />
    </form>
  );
}
