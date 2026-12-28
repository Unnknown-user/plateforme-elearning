"use client";

import { useActionState } from "react";
import { GraduationCap } from "lucide-react";
import { contrastColor, initials } from "@/lib/branding";
import type { LoginBranding } from "@/lib/white-label-rules";
import { signIn, type LoginState } from "./actions";

const fieldClass = "mt-1 w-full rounded-lg border border-zinc-400 bg-white p-2.5 text-zinc-900";

/** Page de connexion : celle d'Abiliteam, ou celle d'un organisme (adresse /login/<identifiant>) à ses couleurs. */
export function LoginForm({ branding }: { branding?: LoginBranding }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, { error: null });

  return (
    <main className="grid min-h-screen bg-white md:grid-cols-2">
      <section
        style={branding ? { background: `linear-gradient(135deg, ${branding.color}, color-mix(in srgb, ${branding.color} 55%, black))`, color: contrastColor(branding.color) } : undefined}
        className={`hidden flex-col justify-between p-12 md:flex ${branding ? "" : "bg-gradient-to-br from-zinc-950 via-indigo-950 to-violet-900 text-white"}`}
      >
        <span className="flex items-center gap-3 text-lg font-semibold">
          {branding ? (
            branding.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- logo public de l'organisme
              <img src={branding.logoUrl} alt="" className="h-12 w-12 rounded-lg bg-white/90 object-contain p-1" />
            ) : (
              <span aria-hidden className="flex h-12 w-12 items-center justify-center rounded-lg bg-white/20 text-base">
                {initials(branding.name)}
              </span>
            )
          ) : (
            <GraduationCap className="h-7 w-7" aria-hidden />
          )}
          {branding ? branding.name : "Abiliteam"}
        </span>
        <div>
          <h2 className="text-3xl font-semibold leading-tight">{branding ? (branding.title ?? `Bienvenue chez ${branding.name}`) : "La formation de vos équipes, à votre image."}</h2>
          <p className="mt-3 max-w-md opacity-90">
            {branding ? (branding.text ?? "Accédez à vos formations et suivez votre progression.") : "Parcours, quiz et suivi de progression, avec les traces utiles pour vos audits."}
          </p>
        </div>
        <span className="text-sm opacity-80">{branding ? "Plateforme de formation" : "Prototype de démonstration"}</span>
      </section>

      <section className="flex items-center justify-center bg-zinc-50 p-6">
        <form action={action} className="w-full max-w-sm space-y-5 rounded-xl border border-zinc-200 bg-white p-8 shadow-sm">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Connexion</h1>
            <p className="mt-1 text-sm text-zinc-600">Accédez à l&apos;espace de votre organisme.</p>
          </div>
          <label className="block text-sm font-medium text-zinc-900">
            E-mail
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              defaultValue={state.email}
              key={state.email}
              className={fieldClass}
            />
          </label>
          <label className="block text-sm font-medium text-zinc-900">
            Mot de passe
            <input name="password" type="password" required autoComplete="current-password" className={fieldClass} />
          </label>
          {state.error && (
            <p role="alert" className="text-sm text-red-700">
              {state.error}
            </p>
          )}
          <button
            type="submit"
            disabled={pending}
            style={branding ? { backgroundColor: branding.color, color: contrastColor(branding.color) } : undefined}
            className={`w-full rounded-lg p-2.5 font-medium hover:opacity-90 disabled:opacity-60 ${branding ? "" : "bg-blue-700 text-white hover:bg-blue-800"}`}
          >
            {pending ? "Connexion…" : "Se connecter"}
          </button>
        </form>
      </section>
    </main>
  );
}
