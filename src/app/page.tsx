import Link from "next/link";
import { ArrowRight, Award, BarChart3, Check, ChevronDown, GraduationCap, Hammer, Send, Share2, ShieldCheck, UserCheck, type LucideIcon } from "lucide-react";
import { AssistantScene } from "@/components/landing/assistant-scene";
import { DeviceShowcase } from "@/components/landing/device-showcase";
import { DocToCourse } from "@/components/landing/doc-to-course";
import { Reveal } from "@/components/landing/reveal";
import { UseCases } from "@/components/landing/use-cases";

// Page d'accueil publique. L'adresse de contact vient de NEXT_PUBLIC_CONTACT_EMAIL (voir .env.example).
// Règle : aucun logo client, témoignage ni chiffre de performance tant qu'ils ne sont pas réels.
// ⚠️ À VÉRIFIER AVANT DE MONTRER À UN PROSPECT : les fonctions d'IA annoncées doivent avoir été essayées.
// ⚠️ À REVOIR AVANT MISE EN VENTE : tarifs, mentions légales, politique de confidentialité.
const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "contact@exemple.fr";
const demoLink = `mailto:${contactEmail}?subject=${encodeURIComponent("Demande de démonstration")}`;

const NAV = [
  { href: "#plateforme", label: "La plateforme" },
  { href: "#accompagnement", label: "Accompagnement" },
  { href: "#cas-usage", label: "Cas d'usage" },
  { href: "#questions", label: "Questions" },
];

const PAINS: { pain: string; answer: string; icon: LucideIcon; card: string }[] = [
  { pain: "«\u00a0Je réexplique tout à chaque nouvel arrivant.\u00a0»", answer: "Vous l'expliquez une fois. La plateforme le transmet à tous les suivants.", icon: UserCheck, card: "bg-gradient-to-br from-indigo-700 to-indigo-950 text-white" },
  { pain: "«\u00a0Quand il part, son savoir-faire part avec lui.\u00a0»", answer: "Ses méthodes deviennent des formations qui restent dans l'entreprise.", icon: Send, card: "bg-gradient-to-br from-indigo-600 to-violet-900 text-white" },
  { pain: "«\u00a0En cas de contrôle, je cherche les preuves partout.\u00a0»", answer: "Qui a suivi quoi, quand, avec quel résultat : tout est au même endroit.", icon: ShieldCheck, card: "bg-gradient-to-br from-blue-700 to-indigo-950 text-white" },
];

const PILLARS: { icon: LucideIcon; title: string; text: string; points: string[] }[] = [
  { icon: Hammer, title: "Construire", text: "Vos parcours, à votre rythme, sans compétence technique.", points: ["Modules, textes, vidéos et PDF", "Quiz avec seuil de réussite et correction", "Duplication et modification à tout moment"] },
  { icon: Share2, title: "Diffuser", text: "Vos salariés accèdent à leurs formations, à votre image.", points: ["Inscription par personne ou par groupe", "Votre nom, votre logo, vos couleurs", "Sur ordinateur, tablette et téléphone"] },
  { icon: BarChart3, title: "Suivre", text: "Vous savez qui avance, et vous gardez la preuve.", points: ["Progression, résultats et échéances", "Équipes suivies et relancées par leurs managers", "Attestations de fin de parcours et exports"] },
];

const SUPPORT = ["Cadrer vos besoins et vos objectifs pédagogiques", "Scénariser vos parcours et relire vos contenus", "Construire des quiz qui vérifient vraiment les acquis", "Analyser le suivi et ajuster vos formations"];

const PROOFS = ["Progression et résultats de chaque salarié", "Liste des personnes à relancer", "Exports pour Excel", "Attestation à votre nom en un clic"];

// Décrit ce que fait la plateforme, sans promettre la conformité ni l'obtention de la certification.
const AUDIT_PROOFS = [
  { when: "Avant", text: "Chaque personne reçoit sa convocation sur la plateforme et en confirme la réception." },
  { when: "Pendant", text: "Avancement, temps de connexion et résultats aux quiz sont enregistrés." },
  { when: "Après", text: "Évaluation à chaud, puis attestation numérotée et inscrite dans un registre." },
  { when: "Le jour de l'audit", text: "Un dossier de preuves par personne et des exports ouvrables dans Excel." },
];

const FAQ = [
  { q: "Faut-il être accompagné pour utiliser la plateforme ?", a: "Non. Les écrans sont conçus pour être pris en main seul. L'accompagnement en ingénierie pédagogique est un complément, sur rendez-vous." },
  { q: "Faut-il utiliser l'IA ?", a: "Non. Les formations, les quiz, le suivi, les attestations et la recherche dans vos documents fonctionnent sans IA ni clé. L'IA est une aide facultative pour construire un parcours à partir d'un document." },
  { q: "La plateforme porte-t-elle notre marque ?", a: "Oui : vos salariés voient votre nom, votre logo et votre couleur." },
  { q: "Faut-il des compétences techniques ?", a: "Non. Les écrans sont conçus pour des dirigeants, des responsables RH, des formateurs et des managers." },
  { q: "L'IA publie-t-elle des formations toute seule ?", a: "Jamais. Elle prépare un brouillon ; une personne de votre entreprise le relit, le corrige et le publie." },
  { q: "Où vont mes documents ?", a: "Pour les fonctions d'IA, les textes nécessaires sont envoyés à Anthropic (Claude) avec votre propre clé. N'y mettez pas de données personnelles." },
  { q: "Comment l'IA est-elle facturée ?", a: "À l'usage, directement à votre entreprise par Anthropic, sur votre compte API. Nous vous accompagnons pour le créer et fixer un plafond." },
  { q: "L'assistant remplace-t-il le service RH ?", a: "Non. Il répond à partir de vos documents généraux, cite sa source, et renvoie vers les RH pour toute situation personnelle." },
  { q: "Une autre entreprise peut-elle voir nos données ?", a: "Non. Chaque entreprise a son propre espace, cloisonné des autres." },
];

const primary = "inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-semibold transition";
const h2 = "text-3xl font-semibold tracking-tight sm:text-5xl";

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-clip bg-white text-zinc-900">
      <header className="sticky top-0 z-30 border-b border-zinc-100 bg-white/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <span className="flex items-center gap-2 whitespace-nowrap text-sm font-semibold sm:text-lg">
            <GraduationCap className="h-7 w-7 text-blue-700" aria-hidden /> Abiliteam
          </span>
          <nav aria-label="Sections" className="hidden gap-7 text-sm font-medium text-zinc-600 lg:flex">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} className="hover:text-zinc-900">
                {item.label}
              </a>
            ))}
          </nav>
          <Link href="/login" className="whitespace-nowrap rounded-full bg-zinc-900 px-3 py-2 text-xs font-medium text-white hover:bg-zinc-700 sm:px-5 sm:py-2.5 sm:text-sm">
            Accéder à mon espace
          </Link>
        </div>
      </header>

      <main>
        <section className="relative isolate bg-slate-950 px-6 pb-24 pt-20 text-white">
          <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
            <div className="drift absolute -left-32 -top-24 h-96 w-96 rounded-full bg-blue-600/50 blur-3xl" />
            <div className="drift-slow absolute -right-24 top-24 h-[28rem] w-[28rem] rounded-full bg-violet-600/40 blur-3xl" />
          </div>
          <div className="mx-auto max-w-5xl text-center">
            <p className="fade-up inline-block rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-medium">
              Pour les PME et ETI
            </p>
            <h1 className="fade-up mx-auto mt-6 max-w-4xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-7xl">
              La plateforme de formation{" "}
              <span className="bg-gradient-to-r from-sky-300 to-violet-300 bg-clip-text text-transparent">de votre entreprise</span>
              <span className="text-violet-300">.</span>
            </h1>
            <p className="fade-up mx-auto mt-6 max-w-2xl text-lg text-zinc-300 sm:text-xl">
              Construisez vos formations, mettez-les à disposition de vos salariés, suivez leur progression et vérifiez les acquis. Une experte en ingénierie pédagogique vous accompagne si vous le souhaitez.
            </p>
            <div className="fade-up mt-9 flex flex-wrap justify-center gap-3">
              <a href={demoLink} className={`${primary} bg-white text-zinc-900 hover:scale-105`}>
                Demander une démonstration
              </a>
              <a href="#plateforme" className={`${primary} border border-white/30 hover:bg-white/10`}>
                Découvrir la plateforme <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
            </div>
          </div>
        </section>

        <section id="plateforme" className="scroll-mt-16 bg-white px-6 py-24">
          <div className="mx-auto max-w-6xl">
            <Reveal className="mx-auto max-w-3xl text-center">
              <h2 className={h2}>Tout ce qu&apos;il faut pour former vos équipes.</h2>
              <p className="mt-4 text-lg text-zinc-600">Trois choses à faire, sur un seul outil.</p>
            </Reveal>
            <ul className="mt-14 grid gap-5 md:grid-cols-3">
              {PILLARS.map(({ icon: Icon, title, text, points }, i) => (
                <li key={title}>
                  <Reveal delay={i * 120} className="h-full">
                    <div className="h-full rounded-3xl bg-white p-8 ring-1 ring-zinc-200 transition hover:-translate-y-1 hover:shadow-xl">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 text-white">
                        <Icon className="h-6 w-6" aria-hidden />
                      </span>
                      <h3 className="mt-6 text-2xl font-semibold">{title}</h3>
                      <p className="mt-2 leading-relaxed text-zinc-600">{text}</p>
                      <ul className="mt-5 space-y-2 border-t border-zinc-100 pt-5 text-sm text-zinc-700">
                        {points.map((point) => (
                          <li key={point} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden /> {point}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-indigo-50 px-6 py-24">
          <Reveal className="mx-auto mb-14 max-w-3xl text-center">
            <h2 className={h2}>Au bureau, à l&apos;atelier, dans la poche.</h2>
            <p className="mt-4 text-lg text-zinc-600">La même plateforme sur ordinateur, tablette et téléphone, sans rien installer.</p>
          </Reveal>
          <DeviceShowcase />
          <p className="mt-6 text-center text-xs text-zinc-500">Maquettes avec des données fictives.</p>
        </section>

        <section id="comment" className="scroll-mt-20 bg-slate-950 px-6 py-24 text-white">
          <div className="mx-auto max-w-5xl">
            <Reveal className="mx-auto mb-12 max-w-3xl text-center">
              <h2 className={h2}>Vous avez déjà vos procédures ? Partez de là.</h2>
              <p className="mt-4 text-lg text-zinc-300">
                Pour construire un parcours, vous pouvez déposer un document : une IA propose les objectifs, les modules et les quiz. Vous relisez, corrigez et publiez. C&apos;est une aide facultative, vous gardez la main.
              </p>
            </Reveal>
            <DocToCourse />
            <p className="mt-4 text-center text-xs text-zinc-400">Illustration avec des données fictives.</p>
          </div>
        </section>

        <section id="accompagnement" className="scroll-mt-20 bg-white px-6 py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
            <Reveal>
              <h2 className={h2}>Une experte de la conception pédagogique à vos côtés.</h2>
              <p className="mt-5 text-lg leading-relaxed text-zinc-600">
                En complément de la plateforme, un accompagnement en ingénierie pédagogique, sur rendez-vous : vous gardez la maîtrise de vos formations, sans y passer vos soirées.
              </p>
              <p className="mt-4 text-sm font-medium text-blue-950">
                Conçue par une professionnelle de la formation : ingénierie pédagogique, financements OPCO, démarche Qualiopi.
              </p>
            </Reveal>
            <ul className="space-y-3">
              {SUPPORT.map((item, i) => (
                <li key={item}>
                  <Reveal delay={i * 90}>
                    <div className="flex items-center gap-4 rounded-2xl bg-indigo-50 p-5 font-medium text-zinc-900">
                      <Check className="h-6 w-6 shrink-0 text-indigo-700" aria-hidden /> {item}
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="qualiopi" className="scroll-mt-20 bg-indigo-50 px-6 py-24">
          <div className="mx-auto max-w-6xl">
            <Reveal className="mx-auto max-w-3xl text-center">
              <h2 className={h2}>Vos preuves de formation, prêtes à présenter.</h2>
              <p className="mt-5 text-lg leading-relaxed text-zinc-600">Abiliteam garde la trace de chaque formation, de l&apos;inscription à l&apos;attestation.</p>
            </Reveal>
            <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {AUDIT_PROOFS.map(({ when, text }, i) => (
                <li key={when}>
                  <Reveal delay={i * 90} className="h-full">
                    <div className="h-full rounded-3xl bg-white p-6 shadow-sm">
                      <h3 className="text-lg font-semibold text-indigo-700">{when}</h3>
                      <p className="mt-3 leading-relaxed text-zinc-700">{text}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
            <p className="mx-auto mt-10 max-w-3xl text-center font-medium text-blue-950">
              Vous préparez ou maintenez une certification Qualiopi ? Nous vous accompagnons pour organiser vos preuves.
            </p>
          </div>
        </section>

        <section className="bg-white px-6 py-24">
          <div className="mx-auto max-w-6xl">
          <Reveal>
            <h2 className={`${h2} max-w-3xl`}>Vous vous êtes déjà dit ça ?</h2>
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {PAINS.map(({ pain, answer, icon: Icon, card }, i) => (
              <Reveal key={pain} delay={i * 100} className="h-full">
                <div className={`h-full rounded-3xl p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-xl ${card}`}>
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
                    <Icon className="h-6 w-6" aria-hidden />
                  </span>
                  <p className="mt-6 text-xl font-semibold leading-snug">{pain}</p>
                  <p className="mt-4 border-t border-white/25 pt-4 leading-relaxed text-white/90">{answer}</p>
                </div>
              </Reveal>
            ))}
          </div>
          </div>
        </section>

        <section id="cas-usage" className="scroll-mt-20 bg-white px-6 py-24">
          <div className="mx-auto max-w-5xl">
            <Reveal>
              <h2 className={`${h2} text-center`}>Par où commencez-vous ?</h2>
            </Reveal>
            <div className="mt-10">
              <UseCases />
            </div>
          </div>
        </section>

        <section id="assistant" className="scroll-mt-16 bg-gradient-to-b from-slate-950 to-indigo-950 px-6 py-24 text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-indigo-200">En option : l&apos;assistant de votre entreprise</p>
            <h2 className={h2}>La réponse est dans vos documents. Plus besoin de vous la demander.</h2>
            <p className="mt-5 text-lg leading-relaxed text-indigo-100">
              Règlement intérieur, convention collective, procédures : l&apos;assistant de votre entreprise répond aux salariés et cite la
              page. Quand il ne sait pas, il le dit.
            </p>
            <ul className="mt-6 space-y-3">
              {["Vos documents, rien d'autre", "La source affichée sous chaque réponse", "Aucun accès aux dossiers personnels"].map((point) => (
                <li key={point} className="flex items-center gap-3 font-medium">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-300 text-emerald-950">
                    <Check className="h-4 w-4" aria-hidden />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </Reveal>
          <div>
            <AssistantScene />
            <p className="mt-3 text-center text-xs text-indigo-200">Exemple fictif.</p>
          </div>
          </div>
        </section>

        <section className="bg-gradient-to-b from-indigo-950 to-slate-950 px-6 py-24 text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
            <Reveal>
              <h2 className={h2}>Le jour du contrôle, vous êtes prêt.</h2>
              <p className="mt-5 text-lg text-zinc-300">Les preuves se constituent pendant que vos équipes se forment.</p>
            </Reveal>
            <ul className="space-y-3">
              {PROOFS.map((proof, i) => (
                <li key={proof}>
                  <Reveal delay={i * 90}>
                    <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 font-medium">
                      <Award className="h-6 w-6 shrink-0 text-emerald-400" aria-hidden /> {proof}
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="questions" className="scroll-mt-20 bg-indigo-50 px-6 py-24">
          <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-3xl font-semibold tracking-tight">Les questions qu&apos;un dirigeant pose</h2>
          <div className="mt-10 space-y-3">
            {FAQ.map(({ q, a }) => (
              <details key={q} className="group rounded-2xl bg-white p-5 shadow-sm">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {q}
                  <ChevronDown className="h-5 w-5 shrink-0 text-zinc-500 transition group-open:rotate-180" aria-hidden />
                </summary>
                <p className="mt-3 leading-relaxed text-zinc-600">{a}</p>
              </details>
            ))}
          </div>
          </div>
        </section>

        <section className="px-6 py-16">
          <Reveal className="mx-auto max-w-6xl">
            <div className="rounded-3xl bg-gradient-to-br from-indigo-700 to-violet-800 px-6 py-20 text-center text-white">
              <h2 className={h2}>Voyez la plateforme sur un cas qui ressemble au vôtre.</h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-blue-100">15 minutes de démonstration, sans engagement.</p>
              <a href={demoLink} className={`${primary} mt-9 bg-white text-zinc-900 hover:scale-105`}>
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
