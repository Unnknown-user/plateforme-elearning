import { ConfirmButton } from "@/components/confirm-button";
import { Card, PageHeader } from "@/components/page-header";
import { aiConfigured, getKeyHint } from "@/lib/ai/key-store";
import { removeAiKey } from "./ai-actions";
import { AiKeyForm } from "./ai-key-form";
import { requireUser } from "@/lib/session";
import { getWhiteLabel } from "@/lib/white-label";
import { getCertificateSettings } from "@/lib/certificate";
import { trainsExternalClients } from "@/lib/conventions";
import { ConventionsForm } from "./conventions-form";
import { BrandingForm } from "./branding-form";
import { CertificateForm } from "./certificate-form";
import { WelcomeForm } from "./welcome-form";

export default async function SettingsPage() {
  const user = await requireUser("organization:manage");
  const { organization } = user;
  const hint = await getKeyHint(organization.id);
  const whiteLabel = await getWhiteLabel(organization.id);
  const certificate = await getCertificateSettings(organization.id);
  const externalClients = await trainsExternalClients(organization.id);

  return (
    <>
      <PageHeader
        title="Paramètres de l'organisme"
        description="Personnalisez l'apparence de la plateforme : vos apprenants et formateurs verront votre nom, votre logo et vos couleurs."
      />
      <BrandingForm
        name={organization.name}
        color={organization.primaryColor}
        logoUrl={organization.logoUrl}
        activityNumber={organization.activityNumber}
        signatoryName={organization.signatoryName}
        signatoryTitle={organization.signatoryTitle}
      />
      <div className="mt-8 max-w-2xl">
        <WelcomeForm slug={whiteLabel.slug} title={whiteLabel.welcomeTitle} text={whiteLabel.welcomeText} />
      </div>
      <div className="mt-8 max-w-2xl">
        <CertificateForm settings={certificate ?? { title: null, intro: null, footer: null, showTime: true, signaturePath: null }} />
      </div>
      <div className="mt-8 max-w-2xl">
        <ConventionsForm enabled={externalClients} />
      </div>
      <div id="ia" className="mt-8 max-w-2xl scroll-mt-6">
        <Card>
          <h2 className="text-lg font-semibold text-zinc-900">Intelligence artificielle</h2>
          <p className="mt-1 mb-4 text-sm text-zinc-600">
            Votre organisme utilise son propre compte API Anthropic et est facturé directement, à l&apos;usage. La clé se crée sur
            platform.claude.com (un abonnement Claude.ai ne suffit pas). Elle est chiffrée et n&apos;est plus jamais affichée.
          </p>
          {!aiConfigured() ? (
            <p className="text-sm text-zinc-700">L&apos;IA n&apos;est pas configurée sur ce serveur (voir le README).</p>
          ) : (
            <>
              {hint && (
                <form action={removeAiKey} className="mb-4 flex flex-wrap items-center gap-3 text-sm text-zinc-900">
                  <span>Clé enregistrée, se terminant par <code>{hint}</code>.</span>
                  <ConfirmButton message="Retirer la clé ? La génération par IA sera désactivée." className="font-medium text-red-700 underline">
                    Retirer
                  </ConfirmButton>
                </form>
              )}
              <AiKeyForm />
            </>
          )}
        </Card>
      </div>
    </>
  );
}
