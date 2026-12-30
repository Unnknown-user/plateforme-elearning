import { generateConvocation, convocationName } from "@/lib/convocation";
import { loadConvocations } from "@/lib/convocations";
import { getCurrentUser } from "@/lib/session";
import { slugify } from "@/lib/tracking";

// PDF d'une convocation : la base ne la renvoie qu'à la personne concernée ou au personnel de son organisme.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Connexion requise." }, { status: 401 });
  const { id } = await params;
  const convocation = /^[0-9a-f-]{36}$/i.test(id) ? (await loadConvocations({ id })).items[0] : undefined;
  if (!convocation) return Response.json({ error: "Convocation introuvable." }, { status: 404 });
  const name = slugify(convocationName(convocation.record));
  return new Response((await generateConvocation(convocation)) as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="convocation-${name}-${slugify(convocation.record.courseTitle)}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
