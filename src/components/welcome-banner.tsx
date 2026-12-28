import { Card } from "@/components/page-header";
import type { WhiteLabel } from "@/lib/white-label";

/** Message d'accueil de l'organisme, en tête des accueils (rien si l'organisme n'en a pas défini). */
export function WelcomeBanner({ welcome }: { welcome: Pick<WhiteLabel, "welcomeTitle" | "welcomeText"> }) {
  if (!welcome.welcomeTitle && !welcome.welcomeText) return null;
  return (
    <Card className="mb-6 border-l-4 !border-l-[var(--brand)]">
      {welcome.welcomeTitle && <h2 className="font-semibold text-zinc-900">{welcome.welcomeTitle}</h2>}
      {welcome.welcomeText && <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-zinc-700">{welcome.welcomeText}</p>}
    </Card>
  );
}
