"use client";

import { useActionState } from "react";
import { saveAiKey, type KeyState } from "./ai-actions";

export function AiKeyForm() {
  const [state, action, pending] = useActionState<KeyState, FormData>(saveAiKey, { error: null });
  return (
    <form action={action} className="space-y-3">
      <label className="block text-sm font-medium text-zinc-900">
        Clé API Anthropic
        <input
          name="apiKey"
          type="password"
          autoComplete="off"
          required
          placeholder="sk-ant-…"
          className="mt-1 w-full rounded-lg border border-zinc-400 bg-white p-2.5 text-sm text-zinc-900"
        />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.saved && <p role="status" className="text-sm text-green-700">Clé enregistrée.</p>}
      <button type="submit" disabled={pending} className="rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-medium text-[var(--brand-contrast)] disabled:opacity-60">
        {pending ? "Vérification…" : "Enregistrer la clé"}
      </button>
    </form>
  );
}
