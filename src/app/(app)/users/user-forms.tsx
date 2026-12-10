"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Copy, KeyRound, Pencil, UserPlus } from "lucide-react";
import { inviteUser, renewLink, updateUserJob, type InviteState, type JobState } from "./actions";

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
      {state.enrolled ? <p className="text-sm text-emerald-900">{state.enrolled} parcours attribué{state.enrolled > 1 ? "s" : ""}.</p> : null}
      {state.warning && <p className="text-sm font-medium text-amber-800">{state.warning}</p>}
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

export function InviteForm({
  courses,
  members,
  departments,
}: {
  courses: { id: string; title: string }[];
  members: { id: string; name: string }[];
  departments: string[];
}) {
  const [state, action, pending] = useActionState<InviteState, FormData>(inviteUser, initial);
  const [role, setRole] = useState("learner");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const toggle = (id: string, on: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  return (
    // Le formulaire est remis à zéro après l'envoi : le rôle et les parcours cochés doivent suivre.
    <form
      action={action}
      onReset={() => {
        setRole("learner");
        setSelected(new Set());
      }}
      className="space-y-4"
    >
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
          <select name="role" defaultValue="learner" onChange={(e) => {
              setRole(e.target.value);
              setSelected(new Set()); // la liste des parcours disparaît pour un formateur : on repart de zéro
            }} className={field}>
            <option value="learner">Apprenant</option>
            <option value="trainer">Formateur</option>
          </select>
        </label>
        <label className="text-sm font-medium text-zinc-900">
          Fonction (facultatif)
          <input name="jobTitle" maxLength={100} placeholder="Ex. : Chargée de paie" className={field} />
        </label>
        <label className="text-sm font-medium text-zinc-900">
          Service (facultatif)
          <input name="department" maxLength={100} list="departments" placeholder="Ex. : Ressources humaines" className={field} />
          <datalist id="departments">
            {departments.map((d) => (
              <option key={d} value={d} />
            ))}
          </datalist>
        </label>
        <label className="text-sm font-medium text-zinc-900 sm:col-span-2">
          Manager de rattachement (facultatif)
          <select name="managerId" defaultValue="" className={field}>
            <option value="">Aucun</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {role === "learner" && (
        <div>
          <span className="text-sm font-medium text-zinc-900">Parcours à attribuer (facultatif)</span>
          {courses.length === 0 ? (
            <p className="mt-1 text-sm text-zinc-600">Aucun parcours publié pour le moment.</p>
          ) : (
            // Liste déroulante à cases à cocher : plusieurs parcours possibles sans encombrer le formulaire.
            <details className="group relative mt-1">
              <summary className={`${field} mt-0 flex cursor-pointer list-none items-center justify-between`}>
                <span>
                  {selected.size === 0 ? "Choisir des parcours…" : `${selected.size} parcours sélectionné${selected.size > 1 ? "s" : ""}`}
                </span>
                <ChevronDown className="h-4 w-4 transition group-open:rotate-180" aria-hidden />
              </summary>
              <div className="absolute z-10 mt-1 max-h-60 w-full space-y-2 overflow-y-auto rounded-lg border border-zinc-300 bg-white p-3 shadow-lg">
                {courses.map((course) => (
                  <label key={course.id} className="flex items-start gap-2 text-sm text-zinc-900">
                    <input
                      type="checkbox"
                      name="courseId"
                      value={course.id}
                      onChange={(e) => toggle(course.id, e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[var(--brand)]"
                    />
                    {course.title}
                  </label>
                ))}
              </div>
            </details>
          )}
        </div>
      )}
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

/** Modification de la fonction, du service et du manager d'une personne déjà créée. */
export function EditJobForm({
  userId,
  userName,
  jobTitle,
  department,
  managerId,
  members,
  departments,
}: {
  userId: string;
  userName: string;
  jobTitle: string | null;
  department: string | null;
  managerId: string | null;
  members: { id: string; name: string }[];
  departments: string[];
}) {
  const [state, action, pending] = useActionState<JobState, FormData>(updateUserJob, { error: null, saved: false });
  const dialog = useRef<HTMLDialogElement>(null);
  // Enregistrement réussi : la fenêtre se ferme, la liste (rechargée par le serveur) montre le résultat.
  useEffect(() => {
    if (state.saved) dialog.current?.close();
  }, [state]);

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
      >
        <Pencil className="h-4 w-4" aria-hidden /> Modifier
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={`edit-title-${userId}`}
        className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-2xl p-0 shadow-xl backdrop:bg-black/40"
      >
        {/* La clé remonte le formulaire quand les valeurs changent : les champs reprennent les données enregistrées. */}
        <form key={`${jobTitle}|${department}|${managerId}`} action={action} className="space-y-4 p-6">
          <h2 id={`edit-title-${userId}`} className="text-lg font-semibold text-zinc-900">
            Modifier {userName}
          </h2>
          <input type="hidden" name="userId" value={userId} />
        <label className="text-sm font-medium text-zinc-900">
          Fonction
          <input name="jobTitle" defaultValue={jobTitle ?? ""} maxLength={100} className={field} />
        </label>
        <label className="text-sm font-medium text-zinc-900">
          Service
          <input name="department" defaultValue={department ?? ""} maxLength={100} list={`departments-${userId}`} className={field} />
          <datalist id={`departments-${userId}`}>
            {departments.map((d) => (
              <option key={d} value={d} />
            ))}
          </datalist>
        </label>
        <label className="text-sm font-medium text-zinc-900">
          Manager
          <select name="managerId" defaultValue={managerId ?? ""} className={field}>
            <option value="">Aucun</option>
            {members
              .filter((m) => m.id !== userId)
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
          </select>
        </label>
          {state.error && (
            <p role="alert" className="text-sm text-red-700">
              {state.error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-medium text-[var(--brand-contrast)] disabled:opacity-60"
            >
              {pending ? "Enregistrement…" : "Enregistrer"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

export function RenewLinkForm({ userId }: { userId: string }) {
  const [state, action, pending] = useActionState<InviteState, FormData>(renewLink, initial);
  // Le résultat s'affiche en bulle sous le bouton : il ne décale pas les lignes de la liste.
  const [closed, setClosed] = useState<InviteState | null>(null);
  const showResult = (state.link || state.error) && closed !== state;
  return (
    <form action={action} className="relative">
      <input type="hidden" name="userId" value={userId} />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 hover:bg-zinc-50 disabled:opacity-60"
      >
        <KeyRound className="h-4 w-4" aria-hidden /> Nouveau lien
      </button>
      {showResult && (
        <div className="absolute right-0 top-full z-20 mt-2 w-[min(28rem,calc(100vw-3rem))] rounded-xl border border-zinc-200 bg-white p-3 shadow-xl">
          <LinkResult state={state} />
          <button type="button" onClick={() => setClosed(state)} className="mt-2 text-xs font-medium text-zinc-600 underline">
            Fermer
          </button>
        </div>
      )}
    </form>
  );
}
