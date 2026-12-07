import type { ReactNode } from "react";
import { BookOpen, House, Sparkles, Users } from "lucide-react";

// Maquettes décoratives de la plateforme (données fictives), dessinées en code : nettes sur tous les écrans.
// Elles reprennent la charte de l'application : menu sombre teinté, cartes en dégradé.

const MENU_BG = "linear-gradient(180deg, #172554, #09090b)";

const STATS = [
  { label: "Complétion", value: "78 %", bg: "from-emerald-600 to-teal-700" },
  { label: "Apprenants", value: "42", bg: "from-blue-600 to-blue-800" },
  { label: "À relancer", value: "5", bg: "from-orange-600 to-rose-600" },
];

const COURSES = [
  { title: "Intégration", percent: "w-4/5", bg: "from-blue-600 to-violet-600" },
  { title: "Sécurité", percent: "w-1/2", bg: "from-emerald-600 to-teal-600" },
  { title: "Management", percent: "w-1/4", bg: "from-orange-500 to-rose-600" },
  { title: "Relation client", percent: "w-2/3", bg: "from-fuchsia-600 to-violet-700" },
];

function Bar({ width, className }: { width: string; className: string }) {
  return (
    <div className="h-1.5 rounded-full bg-zinc-200">
      <div className={`h-full rounded-full ${width} ${className}`} />
    </div>
  );
}

function Screen({ children }: { children: ReactNode }) {
  return <div className="h-full overflow-hidden bg-zinc-50 text-left text-zinc-900">{children}</div>;
}

function Laptop() {
  return (
    <figure className="mx-auto w-full max-w-3xl">
      <div className="rounded-t-2xl bg-zinc-800 p-2.5 shadow-2xl">
        <div className="aspect-[16/10] overflow-hidden rounded-lg">
          <Screen>
            <div className="flex h-full">
              <div style={{ background: MENU_BG }} className="hidden w-1/4 p-3 text-white sm:block">
                <p className="mb-4 text-xs font-semibold">Votre entreprise</p>
                {[House, BookOpen, Users, Sparkles].map((Icon, i) => (
                  <div key={i} className={`mb-1.5 flex items-center gap-2 rounded-lg px-2 py-1.5 text-[10px] ${i === 0 ? "bg-white font-semibold text-zinc-900" : "text-zinc-300"}`}>
                    <Icon className="h-3 w-3" /> {["Accueil", "Parcours", "Équipe", "Assistant"][i]}
                  </div>
                ))}
              </div>
              <div className="flex-1 p-4">
                <p className="text-sm font-semibold">Bonjour Camille</p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {STATS.map((s) => (
                    <div key={s.label} className={`rounded-xl bg-gradient-to-br p-3 text-white ${s.bg}`}>
                      <p className="text-lg font-semibold leading-none">{s.value}</p>
                      <p className="mt-1 text-[9px] text-white/85">{s.label}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 space-y-2 rounded-xl border border-zinc-200 bg-white p-3">
                  {COURSES.map((c) => (
                    <div key={c.title}>
                      <p className="mb-1 text-[10px] font-medium">{c.title}</p>
                      <Bar width={c.percent} className="bg-gradient-to-r from-blue-600 to-violet-600" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Screen>
        </div>
      </div>
      <div className="mx-[-4%] h-3.5 rounded-b-2xl bg-gradient-to-b from-zinc-300 to-zinc-400" />
      <figcaption className="sr-only">Tableau de bord sur ordinateur</figcaption>
    </figure>
  );
}

function Tablet() {
  return (
    <figure className="rounded-[1.4rem] bg-zinc-900 p-2.5 shadow-2xl ring-1 ring-white/10">
      <div className="aspect-[3/4] overflow-hidden rounded-xl">
        <Screen>
          <div className="p-3">
            <p className="text-xs font-semibold">Mes formations</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {COURSES.map((c) => (
                <div key={c.title} className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
                  <div className={`h-12 bg-gradient-to-br ${c.bg}`} />
                  <div className="p-2">
                    <p className="mb-1.5 text-[9px] font-semibold">{c.title}</p>
                    <Bar width={c.percent} className="bg-blue-600" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Screen>
      </div>
      <figcaption className="sr-only">Liste des formations sur tablette</figcaption>
    </figure>
  );
}

function Phone() {
  return (
    <figure className="rounded-[2rem] bg-zinc-900 p-2 shadow-2xl ring-1 ring-white/10">
      <div className="aspect-[9/18.5] overflow-hidden rounded-[1.6rem]">
        <Screen>
          <div className="mx-auto mt-1.5 h-3.5 w-14 rounded-full bg-zinc-900" />
          <div className="p-2.5">
            <div className="rounded-xl bg-gradient-to-br from-blue-700 to-indigo-800 p-3 text-white">
              <p className="text-[8px] text-white/80">Reprendre ma formation</p>
              <p className="mt-0.5 text-[11px] font-semibold">Sécurité au travail</p>
              <div className="mt-2 h-1.5 rounded-full bg-white/30">
                <div className="h-full w-1/2 rounded-full bg-white" />
              </div>
            </div>
            <p className="mb-1.5 mt-3 text-[9px] font-semibold">Assistant</p>
            <p className="ml-auto w-4/5 rounded-xl bg-blue-700 p-2 text-[8px] text-white">Où est le point de rassemblement ?</p>
            <p className="mt-1.5 w-[85%] rounded-xl bg-zinc-200 p-2 text-[8px]">Sur le parking nord, d&apos;après la consigne d&apos;évacuation.</p>
          </div>
        </Screen>
      </div>
      <figcaption className="sr-only">Formation et assistant sur téléphone</figcaption>
    </figure>
  );
}

export function DeviceShowcase() {
  return (
    <div className="relative mx-auto max-w-5xl pb-4 lg:pb-16">
      <Laptop />
      <div className="mt-8 flex items-end justify-center gap-5 lg:contents">
        <div className="w-44 lg:absolute lg:bottom-0 lg:left-0 lg:w-56">
          <div className="float-late">
            <Tablet />
          </div>
        </div>
        <div className="w-28 lg:absolute lg:bottom-0 lg:right-2 lg:w-40">
          <div className="float">
            <Phone />
          </div>
        </div>
      </div>
    </div>
  );
}
