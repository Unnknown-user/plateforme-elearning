"use client";

import { useActionState } from "react";
import { BellRing } from "lucide-react";
import { remindMember, type RemindState } from "./actions";

const initial: RemindState = { error: null, message: null };

/** Bouton de relance : une personne (tous ses parcours non terminés) ou un parcours précis. */
export function RemindForm({
  userId,
  courseId,
  label,
  compact,
  disabledReason,
}: {
  userId: string;
  courseId?: string;
  label: string;
  compact?: boolean;
  /** Si renseignée, le bouton est grisé et la raison s'affiche au survol. */
  disabledReason?: string;
}) {
  const [state, action, pending] = useActionState<RemindState, FormData>(remindMember, initial);
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="userId" value={userId} />
      {courseId && <input type="hidden" name="courseId" value={courseId} />}
      <button
        type="submit"
        disabled={pending || Boolean(disabledReason)}
        title={disabledReason}
        className={`inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white font-medium text-zinc-900 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white ${
          compact ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm"
        }`}
      >
        <BellRing className="h-4 w-4" aria-hidden /> {pending ? "Envoi…" : label}
      </button>
      {disabledReason && <span className="text-xs text-zinc-600">{disabledReason}</span>}
      {state.message && (
        <span role="status" className="text-xs font-medium text-emerald-800">
          {state.message}
        </span>
      )}
      {state.error && (
        <span role="alert" className="text-xs text-red-700">
          {state.error}
        </span>
      )}
    </form>
  );
}
