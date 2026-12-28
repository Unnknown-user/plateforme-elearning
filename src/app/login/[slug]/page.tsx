import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLoginBranding } from "@/lib/white-label";
import { LoginForm } from "../login-form";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const branding = await getLoginBranding((await params).slug);
  return { title: branding ? `Connexion · ${branding.name}` : "Connexion" };
}

// Page de connexion à l'image d'un organisme. Une adresse inconnue ne révèle rien : page introuvable.
export default async function OrganizationLoginPage({ params }: Props) {
  const branding = await getLoginBranding((await params).slug);
  if (!branding) notFound();
  return <LoginForm branding={branding} />;
}
