// Écrans des maquettes : reproductions fidèles de la plateforme, avec des données fictives.
import {
  BookOpen, CheckCircle2, Circle, FileText, GraduationCap, House, ListChecks, PlayCircle, Plus, SendHorizontal, Settings, Sparkles, Users, UsersRound,
} from "lucide-react";

const MENU = [
  { icon: House, label: "Accueil" },
  { icon: BookOpen, label: "Mes parcours" },
  { icon: Users, label: "Apprenants et suivi" },
  { icon: UsersRound, label: "Groupes" },
  { icon: Settings, label: "Paramètres" },
  { icon: Sparkles, label: "Assistant" },
];

function Shell({ active, children }: { active: string; children: React.ReactNode }) {
  return (
    <div className="flex h-full">
      <div style={{ background: "linear-gradient(180deg, #172554, #09090b)" }} className="w-[200px] shrink-0 p-4 text-white">
        <div className="mb-5 flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-700 text-xs font-semibold">MD</span>
          <span className="text-[13px] font-semibold leading-tight">Maison Delorme</span>
        </div>
        {MENU.map(({ icon: Icon, label }) => (
          <div key={label} className={`mb-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-[12px] ${label === active ? "bg-white font-semibold text-zinc-900" : "text-zinc-300"}`}>
            <Icon className="h-4 w-4" /> {label}
          </div>
        ))}
      </div>
      <div className="min-w-0 flex-1 p-6">{children}</div>
    </div>
  );
}

const card = "rounded-2xl border border-slate-200 bg-white";
const primary = "inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2 text-[11px] font-semibold text-white";

export function CreateScreen() {
  return (
    <Shell active="Mes parcours">
      <p className="text-[20px] font-semibold tracking-tight">Nouveau parcours</p>
      <p className="text-[11px] text-zinc-500">Partez d&apos;un document avec l&apos;IA.</p>
      <div className="mt-4 grid grid-cols-[270px_1fr] gap-4">
        <div className={`${card} space-y-3 p-4`}>
          <p className="flex items-center gap-1.5 text-[13px] font-semibold">
            <Sparkles className="h-4 w-4 text-violet-600" /> Créer avec l&apos;IA
          </p>
          <div className="flex items-center gap-2 rounded-xl border-2 border-dashed border-violet-300 bg-violet-50 p-3">
            <FileText className="h-8 w-8 text-rose-600" />
            <span className="text-[11px]">
              <span className="block font-semibold">Procédure-encaissement.pdf</span>
              <span className="text-zinc-500">12 pages</span>
            </span>
          </div>
          <div>
            <p className="mb-1 text-[11px] font-medium">Public visé</p>
            <p className="rounded-lg border border-slate-300 p-2 text-[11px]">Nouveaux vendeurs en boutique</p>
          </div>
          <span className={primary}>
            <Sparkles className="h-3.5 w-3.5" /> Générer le parcours
          </span>
          <p className="text-[9px] text-zinc-500">Résultat en brouillon, à relire avant publication.</p>
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border border-violet-200 bg-violet-50 px-3 py-2 text-[11px] text-violet-900">
            Brouillon préparé par l&apos;IA : relisez avant de publier.
          </div>
          <div className={`${card} p-4`}>
            <p className="text-[14px] font-semibold">Encaisser en toute confiance</p>
            <p className="mt-1 text-[10px] text-zinc-500">Objectifs : appliquer les étapes d&apos;un encaissement · traiter un remboursement · repérer un faux billet</p>
            {["Préparer sa caisse", "Encaisser et rendre la monnaie", "Gérer un remboursement"].map((title, i) => (
              <div key={title} className="mt-2 flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-[11px] font-medium">
                <span className="flex h-5 w-5 items-center justify-center rounded-md bg-blue-700 text-[9px] text-white">{i + 1}</span>
                <span className="flex-1">{title}</span>
                <span className="text-[9px] text-zinc-400">2 contenus</span>
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-violet-200 bg-violet-50 p-4">
            <p className="flex items-center gap-1.5 text-[12px] font-semibold">
              <ListChecks className="h-4 w-4 text-violet-700" /> Quiz · question 1 sur 5
            </p>
            <p className="mt-2 text-[11px] font-medium">Que faire avant d&apos;ouvrir la caisse le matin ?</p>
            {[["Compter le fond de caisse", true], ["Attendre le premier client", false], ["Noter le total la veille au soir", false]].map(([label, ok]) => (
              <p key={String(label)} className={`mt-1 flex items-center gap-1.5 text-[11px] ${ok ? "font-semibold text-emerald-700" : "text-zinc-600"}`}>
                {ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5 text-zinc-300" />} {label}
              </p>
            ))}
          </div>
        </div>
      </div>
    </Shell>
  );
}

export function FollowScreen() {
  return (
    <Shell active="Accueil">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[20px] font-semibold tracking-tight">Bonjour Camille</p>
          <p className="text-[11px] text-zinc-500">Voici où en sont vos formations.</p>
        </div>
        <span className={primary}>
          <Plus className="h-3.5 w-3.5" /> Nouveau parcours
        </span>
      </div>
      <div className="mt-4 grid grid-cols-4 gap-3">
        {[["78 %", "Complétion", "from-emerald-700 to-teal-700"], ["42", "Apprenants", "from-blue-700 to-blue-900"], ["8", "Parcours", "from-violet-600 to-indigo-700"], ["5", "À relancer", "from-orange-600 to-rose-600"]].map(([value, label, bg]) => (
          <div key={label} className={`rounded-2xl bg-gradient-to-br p-4 text-white ${bg}`}>
            <p className="text-[24px] font-semibold leading-none">{value}</p>
            <p className="mt-1.5 text-[10px] text-white/85">{label}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div className={`${card} p-4`}>
          <p className="text-[13px] font-semibold">À relancer</p>
          {[["BERNARD Julie", "Sécurité au travail", "Non commencé"], ["MOREL Karim", "Accueil", "Inactif 18 jours"], ["PETIT Sarah", "RGPD au quotidien", "Non commencé"], ["ROUX Théo", "Sécurité au travail", "Inactif 21 jours"], ["DUPONT Inès", "Encaissement", "Non commencé"]].map(([name, course, state]) => (
            <div key={name} className="mt-2.5 flex items-center gap-2 border-t border-slate-100 pt-2.5 text-[11px]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-[8px] font-semibold">{name!.split(" ").map((w) => w[0]).join("")}</span>
              <span className="flex-1">
                <span className="block font-medium">{name}</span>
                <span className="text-[9px] text-zinc-500">{course}</span>
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px]">{state}</span>
            </div>
          ))}
        </div>
        <div className={`${card} p-4`}>
          <p className="text-[13px] font-semibold">Parcours les plus suivis</p>
          {[["Accueil des nouveaux", "31/34", 91], ["Sécurité au travail", "29/42", 69], ["Encaissement", "12/18", 66], ["RGPD au quotidien", "17/40", 42], ["Management", "3/9", 33]].map(([title, done, rate]) => (
            <div key={String(title)} className="mt-3.5">
              <div className="mb-1 flex justify-between text-[10px]">
                <span className="font-medium">{title}</span>
                <span className="text-zinc-500">{done} terminés</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100">
                <div style={{ width: `${rate}%` }} className="h-full rounded-full bg-blue-700" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}

export function LearnScreen() {
  return (
    <Shell active="Mes parcours">
      <div className="rounded-2xl bg-gradient-to-br from-blue-700 to-indigo-800 p-5 text-white">
        <p className="text-[18px] font-semibold">Accueillir un client en boutique</p>
        <p className="mt-1 text-[10px] text-white/80">45 min · 3 modules</p>
        <div className="mt-3 h-1.5 w-2/3 rounded-full bg-white/25">
          <div className="h-full w-3/5 rounded-full bg-white" />
        </div>
      </div>
      <div className="mt-4 grid grid-cols-[1fr_230px] gap-4">
        <div className="space-y-3">
          <div className={`${card} p-4`}>
            <p className="flex items-center gap-1.5 text-[12px] font-semibold">
              <PlayCircle className="h-4 w-4 text-blue-700" /> Les trois premières secondes
            </p>
            <div className="mt-2 flex h-[150px] items-center justify-center rounded-xl bg-zinc-900">
              <PlayCircle className="h-12 w-12 text-white/90" />
            </div>
          </div>
          <div className={`${card} p-4 text-[11px] leading-relaxed text-zinc-700`}>
            Saluez chaque personne dès son entrée, même si vous êtes occupé. Un regard et un « bonjour » suffisent à montrer qu&apos;elle est attendue.
          </div>
          <div className="flex justify-end">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 px-3 py-2 text-[11px] font-semibold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" /> Terminé
            </span>
          </div>
        </div>
        <div className={`${card} h-fit p-4`}>
          <p className="text-[12px] font-semibold">Votre progression</p>
          {["Préparer l'accueil", "Les premiers mots", "Conseiller sans forcer", "Quiz final"].map((step, i) => (
            <p key={step} className="mt-2.5 flex items-center gap-2 text-[11px]">
              {i < 2 ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Circle className="h-4 w-4 text-zinc-300" />} {step}
            </p>
          ))}
          <p className="mt-4 flex items-center gap-1.5 rounded-lg bg-slate-100 p-2 text-[10px] text-zinc-600">
            <GraduationCap className="h-3.5 w-3.5" /> Attestation à la fin du parcours
          </p>
        </div>
      </div>
    </Shell>
  );
}

export function QuizScreen() {
  return (
    <div className="h-full p-5">
      <p className="text-[11px] text-zinc-500">Quiz final · question 2 sur 5</p>
      <p className="mt-1 text-[17px] font-semibold leading-snug">Un client attend pendant que vous êtes au téléphone. Que faites-vous ?</p>
      {["Je termine sans le regarder", "Je le salue d'un signe et j'abrège l'appel", "Je lui demande de revenir plus tard"].map((answer, i) => (
        <p key={answer} className={`mt-3 flex items-center gap-2.5 rounded-xl border p-3 text-[13px] ${i === 1 ? "border-blue-700 bg-blue-50 font-medium" : "border-slate-200 bg-white"}`}>
          {i === 1 ? <CheckCircle2 className="h-4 w-4 text-blue-700" /> : <Circle className="h-4 w-4 text-zinc-300" />} {answer}
        </p>
      ))}
      <p className="mt-5 inline-block rounded-lg bg-blue-700 px-4 py-2.5 text-[12px] font-semibold text-white">Valider mes réponses</p>
      <p className="mt-3 text-[10px] text-zinc-500">Réussite à 70 % · tentative 1 sur 3</p>
    </div>
  );
}

export function PhoneScreen() {
  return (
    <div className="flex h-full flex-col p-3.5 pt-9">
      <p className="flex items-center gap-1.5 text-[14px] font-semibold">
        <Sparkles className="h-4 w-4 text-violet-600" /> Assistant
      </p>
      <p className="ml-auto mt-3 w-[85%] rounded-2xl bg-blue-700 p-3 text-[12px] text-white">Je peux échanger un article sans ticket ?</p>
      <div className="mt-2 w-[92%] rounded-2xl bg-slate-200 p-3 text-[12px] leading-snug">
        Oui, avec la carte de fidélité, sous 15 jours. Sinon, demandez à votre responsable.
        <p className="mt-2 flex w-fit items-center gap-1 rounded-full bg-white px-2 py-1 text-[9px]">
          <FileText className="h-2.5 w-2.5" /> Procédure retours, page 3
        </p>
      </div>
      <p className="ml-auto mt-2 w-[70%] rounded-2xl bg-blue-700 p-3 text-[12px] text-white">Et au-delà de 15 jours ?</p>
      <p className="mt-2 w-[85%] rounded-2xl bg-slate-200 p-3 text-[12px]">Un avoir peut être proposé par le responsable.</p>
      <div className="mt-auto flex items-center gap-2 rounded-xl border border-slate-300 bg-white p-2.5 text-[11px] text-zinc-400">
        <span className="flex-1">Posez votre question…</span>
        <SendHorizontal className="h-4 w-4 text-blue-700" />
      </div>
    </div>
  );
}
