import { PageHeader } from "@/components/page-header";
import { can } from "@/lib/permissions";
import { requireUser } from "@/lib/session";
import { LearnersTabs } from "./learners-tabs";

// En-tête commun : le suivi et les preuves sont des onglets, dans l'ordre de la formation.
export default async function LearnersLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("learners:view");
  return (
    <>
      <PageHeader title="Apprenants et suivi" description="Progression, temps passé et résultats : les traces de votre organisme." />
      <LearnersTabs showAttestations={can(user.role, "organization:manage")} />
      {children}
    </>
  );
}
