import Link from "next/link";
import { CheckCircle2, PencilLine, Plus } from "lucide-react";
import { CourseCard, StatCard } from "@/components/course-ui";
import { Card, PageHeader } from "@/components/page-header";
import { listCourses, loadCoverUrls, type CourseSummary } from "@/lib/courses";
import { requireUser } from "@/lib/session";

type Filter = "publies" | "brouillons" | undefined;

// Un parcours = une formation complète (par exemple « Accueillir un nouvel arrivant »). Un module en est un chapitre :
// il n'a pas de page à part, il se gère à l'intérieur de son parcours.
export default async function CoursesPage({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  await requireUser("course:manage");
  const { statut } = await searchParams;
  const filter: Filter = statut === "publies" || statut === "brouillons" ? statut : undefined;

  const courses = await listCourses();
  const covers = await loadCoverUrls(courses.map((c) => c.id));
  const indexed = courses.map((course, index) => ({ course, index }));
  const published = indexed.filter(({ course }) => course.status === "published");
  const drafts = indexed.filter(({ course }) => course.status !== "published");

  const cards: { id: Filter; href: string; tone: "emerald" | "amber"; icon: React.ReactNode; label: string; value: number }[] = [
    { id: "publies", href: "/courses?statut=publies", tone: "emerald", icon: <CheckCircle2 className="h-6 w-6" aria-hidden />, label: "Publiés", value: published.length },
    { id: "brouillons", href: "/courses?statut=brouillons", tone: "amber", icon: <PencilLine className="h-6 w-6" aria-hidden />, label: "Brouillons", value: drafts.length },
  ];

  const section = (title: string, hint: string, list: { course: CourseSummary; index: number }[]) => (
    <section className="mb-10">
      <h2 className="text-lg font-semibold text-zinc-900">
        {title} <span className="font-normal text-zinc-600">({list.length})</span>
      </h2>
      <p className="mb-4 text-sm text-zinc-600">{hint}</p>
      {list.length === 0 ? (
        <Card className="py-8 text-center text-sm text-zinc-600">Aucun parcours dans cette catégorie.</Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {list.map(({ course, index }) => (
            <CourseCard key={course.id} course={course} href={`/courses/${course.id}`} index={index} showStatus coverUrl={covers[course.id]} />
          ))}
        </div>
      )}
    </section>
  );

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader title="Mes parcours" description="Créez, organisez et publiez vos formations." />
        <Link
          href="/courses/new"
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2.5 text-sm font-medium text-[var(--brand-contrast)] shadow-sm hover:opacity-90"
        >
          <Plus className="h-4 w-4" aria-hidden /> Nouveau parcours
        </Link>
      </div>

      <nav aria-label="Filtrer les parcours" className="mb-8 grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={filter === card.id ? "/courses" : card.href}
            title={filter === card.id ? "Cliquer pour tout afficher" : undefined}
            aria-current={filter === card.id ? "page" : undefined}
            className={`block rounded-2xl transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${
              filter === card.id ? "ring-4 ring-zinc-900/20 ring-offset-2" : ""
            }`}
          >
            <StatCard tone={card.tone} icon={card.icon} label={card.label} value={card.value} />
          </Link>
        ))}
      </nav>

      {courses.length === 0 ? (
        <Card className="py-14 text-center text-zinc-600">Aucun parcours pour le moment. Créez le premier !</Card>
      ) : filter === "publies" ? (
        section("Publiés", "Visibles par les apprenants inscrits.", published)
      ) : filter === "brouillons" ? (
        section("Brouillons", "En préparation : les apprenants ne les voient pas.", drafts)
      ) : (
        <>
          {section("Publiés", "Visibles par les apprenants inscrits.", published)}
          {section("Brouillons", "En préparation : les apprenants ne les voient pas.", drafts)}
        </>
      )}
    </>
  );
}
