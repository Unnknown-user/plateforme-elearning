import Link from "next/link";
import { ArrowRight, Award, BarChart3, BookOpen, CheckCircle2, ChevronDown, GraduationCap, ListChecks, Palette, Users, type LucideIcon } from "lucide-react";
import { BrandPlayground } from "@/components/landing/brand-playground";
import { Reveal } from "@/components/landing/reveal";
import { UseCases } from "@/components/landing/use-cases";

// Page d'accueil publique. L'adresse de contact vient de NEXT_PUBLIC_CONTACT_EMAIL (voir .env.example).
// Règle : aucun logo client, témoignage ni chiffre tant qu'ils ne sont pas réels.
// ⚠️ À REVOIR AVANT MISE EN VENTE : textes commerciaux, tarifs, mentions légales, politique de confidentialité.
const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "contact@exemple.fr";
const demoLink = `mailto:${contactEmail}?subject=${encodeURIComponent("Demande de démonstration")}`;

const NAV = [
  { href: "#fonctionnalites", label: "Plateforme" },
  { href: "#cas-usage", label: "Cas d'usage" },
  { href: "#marque", label: "Votre marque" },
  { href: "#questions", label: "Questions" },
];

const FEATURES: { icon: LucideIcon; title: string; text: string; tone: string; span: string }[] = [
  { icon: BookOpen, title: "Des parcours en quelques clics", text: "Modules, textes, vidéos et PDF. Réorganisez, dupliquez, publiez, et voyez exactement ce que verra l'apprenant.", tone: "bg-sky-100 text-sky-700", span: "lg:col-span-2" },
  { icon: ListChecks, title: "Des quiz qui évaluent", text: "Seuil de réussite, tentatives et correction paramétrables.", tone: "bg-amber-100 text-amber-700", span: "" },
  { icon: Users, title: "Vos équipes, vos groupes", text: "Invitez par lien et inscrivez un service entier d'un seul geste.", tone: "bg-violet-100 text-violet-700", span: "" },
  { icon: BarChart3, title: "Un tableau de bord clair", text: "Taux de complétion, personnes à relancer, parcours les plus suivis : vous savez quoi faire en arrivant.", tone: "bg-emerald-100 text-emerald-700", span: "lg:col-span-2" },
];

const STEPS = [
  { title: "Mettez vos couleurs", text: "Nom, logo et couleur : la plateforme devient la vôtre." },
  { title: "Créez ou dupliquez un parcours", text: "Assemblez vos contenus et ajoutez un quiz." },
  { title: "Invitez et suivez", text: "Vos équipes se forment, les traces se constituent toutes seules." },
];

const FAQ = [
  { q: "Faut-il des compétences techniques ?", a: "Non. Les écrans sont conçus pour des responsables RH, des formateurs et des managers." },
  { q: "Les apprenants doivent-ils installer quelque chose ?", a: "Non. La plateforme s'utilise dans un navigateur, sur ordinateur comme sur téléphone." },
  { q: "Que fournit la plateforme pour un audit ?", a: "La progression, le temps de présence enregistré, les résultats aux quiz, des exports CSV et une attestation de fin de formation." },
  { q: "Une autre organisation peut-elle voir nos données ?", a: "Non. Chaque organisation a son propre espace, cloisonné des autres." },
];

const primary = "inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-semibold transition";

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-clip bg-white text-zinc-900">
      <header className="sticky top-0 z-30 border-b border-zinc-100 bg-white/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <span className="flex items-center gap-2 text-lg font-semibold">
            <GraduationCap className="h-7 w-7 text-blue-700" aria-hidden /> Plateforme e-learning
          </span>
          <nav aria-label="Sections" className="hidden gap-7 text-sm font-medium text-zinc-600 lg:flex">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} className="hover:text-zinc-900">
                {item.label}
              </a>
            ))}
          </nav>
          <Link href="/login" className="rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-700">
            Accéder à mon espace
          </Link>
        </div>
      </header>

      <main>
        <section className="relative isolate bg-zinc-950 px-6 pb-24 pt-20 text-white">
          <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
            <div className="drift absolute -left-32 -top-24 h-96 w-96 rounded-full bg-blue-600/50 blur-3xl" />
            <div className="drift-slow absolute -right-24 top-24 h-[28rem] w-[28rem] rounded-full bg-violet-600/40 blur-3xl" />
            <div className="drift absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-cyan-500/30 blur-3xl" />
          </div>
          <div className="mx-auto max-w-6xl text-center">
            <p className="fade-up inline-block rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-medium">
              Pour les PME, ETI et organismes de formation
            </p>
            <h1 className="fade-up mx-auto mt-6 max-w-4xl text-4xl font-semibold leading-[1.1] tracking-tight sm:text-6xl">
              Votre plateforme de formation, <span className="bg-gradient-to-r from-sky-300 to-violet-300 bg-clip-text text-transparent">à votre image.</span>
            </h1>
            <p className="fade-up mx-auto mt-6 max-w-2xl text-lg text-zinc-300">
              Formez vos équipes, suivez leur progression et gardez la preuve, sans outil compliqué.
            </p>
            <div className="fade-up mt-9 flex flex-wrap justify-center gap-3">
              <a href={demoLink} className={`${primary} bg-white text-zinc-900 hover:scale-105`}>
                Demander une démonstration
              </a>
              <a href="#marque" className={`${primary} border border-white/30 hover:bg-white/10`}>
                L&apos;essayer à mes couleurs <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
            </div>
          </div>

          <div aria-hidden className="fade-up relative mx-auto mt-16 max-w-4xl">
            <div className="rounded-3xl border border-white/15 bg-white/10 p-3 shadow-2xl backdrop-blur">
              <div className="rounded-2xl bg-zinc-50 p-6 text-left text-zinc-900">
                <p className="font-semibold">Tableau de bord</p>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  {[["Complétion", "w-3/4"], ["En cours", "w-1/2"], ["À relancer", "w-1/4"]].map(([label, width]) => (
                    <div key={label} className="rounded-xl border border-zinc-200 bg-white p-4">
                      <p className="text-xs text-zinc-500">{label}</p>
                      <div className="mt-3 h-2 rounded-full bg-zinc-100">
                        <div className={`grow-bar h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-500 ${width}`} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-3 space-y-2">
                  {["Accueillir un nouvel arrivant", "Sécurité au travail", "Communication écrite"].map((title, i) => (
                    <div key={title} className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-3 text-sm">
                      <span className={`h-8 w-8 rounded-lg ${["bg-blue-500", "bg-emerald-500", "bg-amber-500"][i]}`} />
                      {title}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="float absolute -right-3 -top-6 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-zinc-900 shadow-xl sm:-right-10">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" /> Quiz réussi
            </div>
            <div className="float-late absolute -bottom-5 -left-3 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-zinc-900 shadow-xl sm:-left-10">
              <Award className="h-5 w-5 text-violet-600" /> Attestation prête
            </div>
          </div>
        </section>

        <section id="fonctionnalites" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-24">
          <Reveal>
            <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Tout ce qu&apos;il faut pour former. Rien qui vous ralentit.</h2>
          </Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text, tone, span }, i) => (
              <Reveal key={title} delay={i * 80} className={span}>
                <div className="h-full rounded-3xl border border-zinc-200 p-8 transition hover:-translate-y-1 hover:shadow-xl">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}>
                    <Icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                  <p className="mt-2 leading-relaxed text-zinc-600">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="cas-usage" className="scroll-mt-20 bg-zinc-50 px-6 py-24">
          <div className="mx-auto max-w-5xl">
            <Reveal>
              <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-4xl">Quel est votre besoin ?</h2>
            </Reveal>
            <div className="mt-10">
              <UseCases />
            </div>
          </div>
        </section>

        <section id="marque" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-24">
          <Reveal>
            <h2 className="flex items-center gap-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              <Palette className="h-8 w-8 text-violet-600" aria-hidden /> Essayez-la à vos couleurs
            </h2>
            <p className="mt-3 mb-12 text-zinc-600">Changez le nom et la couleur : l&apos;aperçu suit en direct.</p>
          </Reveal>
          <BrandPlayground />
        </section>

        <section className="bg-zinc-50 px-6 py-24">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-4xl">Comment ça marche</h2>
            </Reveal>
            <ol className="mt-12 grid gap-5 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <li key={step.title}>
                  <Reveal delay={i * 120} className="h-full">
                    <div className="h-full rounded-3xl bg-white p-8 ring-1 ring-zinc-200">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-violet-600 font-semibold text-white">{i + 1}</span>
                      <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                      <p className="mt-2 text-zinc-600">{step.text}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
            <p className="mt-10 text-center text-sm text-zinc-600">
              Conçue par une professionnelle de la formation : ingénierie pédagogique, financements OPCO, démarche Qualiopi.
            </p>
          </div>
        </section>

        <section id="questions" className="mx-auto max-w-3xl scroll-mt-24 px-6 py-24">
          <h2 className="text-center text-3xl font-semibold tracking-tight">Questions fréquentes</h2>
          <div className="mt-10 divide-y divide-zinc-200 border-y border-zinc-200">
            {FAQ.map(({ q, a }) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {q}
                  <ChevronDown className="h-5 w-5 shrink-0 text-zinc-500 transition group-open:rotate-180" aria-hidden />
                </summary>
                <p className="mt-3 leading-relaxed text-zinc-600">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="px-6 pb-16">
          <Reveal className="mx-auto max-w-6xl">
            <div className="rounded-3xl bg-gradient-to-br from-blue-700 to-violet-700 px-6 py-16 text-center text-white">
              <h2 className="text-3xl font-semibold tracking-tight">Voyez-la avec vos propres besoins</h2>
              <p className="mx-auto mt-3 max-w-xl text-blue-100">Une démonstration de 15 minutes : un parcours, un quiz, le suivi et l&apos;attestation.</p>
              <a href={demoLink} className={`${primary} mt-8 bg-white text-zinc-900 hover:scale-105`}>
                Demander une démonstration
              </a>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-zinc-100 px-6 py-8 text-center text-sm text-zinc-600">
        Prototype de démonstration : toutes les données présentées sont fictives.
      </footer>
    </div>
  );
}
