// Lecture des parcours depuis la base (côté serveur). Les règles d'isolation et de visibilité
// (un apprenant ne voit que les parcours publiés) sont appliquées par la base elle-même.
import { createClient } from "@/lib/supabase/server";

export type CourseStatus = "draft" | "published";
export type ContentType = "text" | "video" | "pdf" | "image";

export type ContentRow = {
  id: string;
  type: ContentType;
  title: string;
  body: string | null;
  url: string | null;
  file_path: string | null;
  position: number;
};
export type ModuleRow = { id: string; title: string; position: number; contents: ContentRow[] };
export type CourseSummary = {
  id: string;
  title: string;
  description: string;
  duration_minutes: number;
  status: CourseStatus;
  created_at: string;
  modules: { id: string }[];
};
export type CourseDetail = Omit<CourseSummary, "modules"> & { objectives: string; ai_generated: boolean; modules: ModuleRow[] };

export async function listCourses(): Promise<CourseSummary[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("courses")
    .select("id, title, description, duration_minutes, status, created_at, modules(id)")
    .order("created_at", { ascending: false })
    .returns<CourseSummary[]>();
  return data ?? [];
}

export async function getCourse(id: string): Promise<CourseDetail | null> {
  // Un identifiant mal formé ferait échouer la requête : on le traite comme « introuvable ».
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("courses")
    .select(
      "id, title, description, objectives, duration_minutes, status, created_at, ai_generated, modules(id, title, position, contents(id, type, title, body, url, file_path, position))",
    )
    .eq("id", id)
    .maybeSingle<CourseDetail>();
  if (!data) return null;
  data.modules.sort((a, b) => a.position - b.position);
  data.modules.forEach((m) => m.contents.sort((a, b) => a.position - b.position));
  return data;
}

/** Lu à part : une base sans la migration 0018 n'empêche pas d'afficher le parcours. */
export async function getCourseDueDays(id: string): Promise<number | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("courses").select("due_days").eq("id", id).maybeSingle<{ due_days: number | null }>();
  return data?.due_days ?? null;
}

/** Liens temporaires (1 h) vers les PDF d'un parcours, indexés par chemin de fichier. */
export async function signedPdfUrls(course: CourseDetail): Promise<Record<string, string>> {
  const paths = course.modules.flatMap((m) => m.contents.flatMap((c) => (c.file_path ? [c.file_path] : [])));
  if (paths.length === 0) return {};
  const supabase = await createClient();
  const { data } = await supabase.storage.from("course-files").createSignedUrls(paths, 3600);
  const urls: Record<string, string> = {};
  data?.forEach((item) => {
    if (item.path && item.signedUrl) urls[item.path] = item.signedUrl;
  });
  return urls;
}

/**
 * Images de couverture des parcours, en liens temporaires (1 h), indexées par identifiant de parcours.
 * Lues à part : une base sans les migrations 0020 et 0021 n'empêche pas d'afficher les parcours.
 */
export async function loadCoverUrls(courseIds: string[]): Promise<Record<string, string>> {
  if (courseIds.length === 0) return {};
  const supabase = await createClient();
  const { data, error } = await supabase.from("courses").select("id, cover_path").in("id", courseIds).not("cover_path", "is", null).returns<{ id: string; cover_path: string }[]>();
  if (error || !data?.length) return {};
  const signed = await supabase.storage.from("course-files").createSignedUrls(data.map((c) => c.cover_path), 3600);
  const byPath = new Map((signed.data ?? []).flatMap((item) => (item.path && item.signedUrl ? [[item.path, item.signedUrl] as const] : [])));
  return Object.fromEntries(data.flatMap((c) => (byPath.has(c.cover_path) ? [[c.id, byPath.get(c.cover_path)!] as const] : [])));
}

/** Chemin de l'image de couverture (nul si aucune, ou si la migration 0021 n'est pas appliquée). */
export async function getCoverPath(courseId: string): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("courses").select("cover_path").eq("id", courseId).maybeSingle<{ cover_path: string | null }>();
  return data?.cover_path ?? null;
}
