import { PageHeader } from "@/components/page-header";
import { trainsExternalClients } from "@/lib/conventions";
import { can } from "@/lib/permissions";
import { requireUser } from "@/lib/session";
import { LearnersTabs } from "./learners-tabs";

// En-tête commun : le suivi et les preuves sont des onglets, dans l'ordre de la formation.
export default async function LearnersLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("learners:view");
  const isAdmin = can(user.role, "organization:manage");
  const showConventions = isAdmin && (await trainsExternalClients(user.organization.id));
  return (
    <>
      <PageHeader title="Apprenants et suivi" description="Progression, temps passé et résultats : les traces de votre organisme." />
      <LearnersTabs showAdminTabs={isAdmin} showConventions={showConventions} />
      {children}
    </>
  );
}
