import { loadConventions } from "@/lib/conventions";
import { can } from "@/lib/permissions";
import { getCurrentUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/tracking";

// Téléchargement d'une convention signée (administrateur). La base et le stockage limitent à son organisme.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Connexion requise." }, { status: 401 });
  if (!can(user.role, "organization:manage")) return Response.json({ error: "Accès refusé." }, { status: 403 });

  const { id } = await params;
  const convention = (await loadConventions()).items.find((c) => c.id === id);
  if (!convention) return Response.json({ error: "Convention introuvable." }, { status: 404 });
  const supabase = await createClient();
  const { data } = await supabase.storage.from("conventions").download(convention.filePath);
  if (!data) return Response.json({ error: "Fichier introuvable." }, { status: 404 });
  return new Response(data, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="convention-${slugify(convention.title)}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
