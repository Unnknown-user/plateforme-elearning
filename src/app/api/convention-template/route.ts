import { conventionTemplate } from "@/lib/convention-template";
import { can } from "@/lib/permissions";
import { getCurrentUser } from "@/lib/session";

// Trame de convention à compléter (administrateur).
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Connexion requise." }, { status: 401 });
  if (!can(user.role, "organization:manage")) return Response.json({ error: "Accès refusé." }, { status: 403 });
  return new Response(conventionTemplate(user.organization), {
    headers: {
      "Content-Type": "application/rtf",
      "Content-Disposition": 'attachment; filename="trame-convention-formation.rtf"',
      "Cache-Control": "private, no-store",
    },
  });
}
