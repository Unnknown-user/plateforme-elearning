"use client";

import { useActionState, useSyncExternalStore } from "react";
import { PASSWORD_MIN } from "@/lib/users-rules";
import { acceptInvitation, type AcceptState } from "./actions";

const field = "mt-1 w-full rounded-lg border border-zinc-400 bg-white p-2.5 text-zinc-900";

// La partie « # » de l'adresse n'existe que dans le navigateur.
const subscribe = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};

export default function InvitationPage() {
  const fragment = useSyncExternalStore(subscribe, () => window.location.hash, () => "");
  const [state, action, pending] = useActionState<AcceptState, FormData>(acceptInvitation, { error: null });

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-zinc-950 via-indigo-950 to-violet-900 p-6">
      <form action={action} className="w-full max-w-sm space-y-5 rounded-xl border border-zinc-200 bg-white p-8 shadow-sm">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Choisissez votre mot de passe</h1>
          <p className="mt-1 text-sm text-zinc-600">Au moins {PASSWORD_MIN} caractères, avec une lettre et un chiffre.</p>
        </div>
        <input type="hidden" name="fragment" value={fragment} />
        <label className="block text-sm font-medium text-zinc-900">
          Mot de passe
          <input name="password" type="password" required autoComplete="new-password" className={field} />
        </label>
        <label className="block text-sm font-medium text-zinc-900">
          Confirmation
          <input name="confirmation" type="password" required autoComplete="new-password" className={field} />
        </label>
        {state.error && (
          <p role="alert" className="text-sm text-red-700">
            {state.error}
          </p>
        )}
        <button type="submit" disabled={pending} className="w-full rounded-lg bg-blue-700 p-2.5 font-medium text-white hover:bg-blue-800 disabled:opacity-60">
          {pending ? "Validation…" : "Accéder à mon espace"}
        </button>
      </form>
    </main>
  );
}
