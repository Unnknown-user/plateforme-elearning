import { Suspense, type CSSProperties } from "react";
import { LogOut } from "lucide-react";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarNav } from "@/components/sidebar-nav";
import { contrastColor, initials } from "@/lib/branding";
import { getMenu, ROLE_LABELS } from "@/lib/permissions";
import { requireUser } from "@/lib/session";
import { hasTeamMembers } from "@/lib/team-data";
import { signOut } from "@/app/login/actions";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-6 text-zinc-600">Chargement…</p>}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}

async function AppShell({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const { organization } = user;
  const brand = organization.primaryColor;
  const hasTeam = await hasTeamMembers(user);

  // Marque blanche : la couleur de l'organisme est exposée à toute l'interface via des variables CSS.
  const brandVars = { "--brand": brand, "--brand-contrast": contrastColor(brand) } as CSSProperties;

  return (
    <div style={brandVars} className="app-surface min-h-screen md:grid md:grid-cols-[17rem_1fr]">
      <AppSidebar
        brand={
        <div className="flex items-center gap-3">
          {organization.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- logo hébergé sur Supabase Storage
            <img src={organization.logoUrl} alt="" className="h-10 w-10 rounded-lg bg-white object-contain p-1" />
          ) : (
            <span
              aria-hidden
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--brand)] font-semibold text-[var(--brand-contrast)]"
            >
              {initials(organization.name)}
            </span>
          )}
          <span className="font-semibold leading-tight text-white">{organization.name}</span>
        </div>
        }
      >
        <SidebarNav items={getMenu(user.role, { hasTeam })} />

        <div className="mt-auto flex items-center gap-3 border-t border-white/15 pt-4">
          <span
            aria-hidden
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-sm font-semibold text-[var(--brand-contrast)]"
          >
            {initials(user.fullName)}
          </span>
          <div className="min-w-0 flex-1 text-sm">
            <p className="truncate font-medium text-white">{user.fullName}</p>
            <p className="text-zinc-400">{ROLE_LABELS[user.role]}</p>
          </div>
          <form action={signOut}>
            <button
              title="Se déconnecter"
              aria-label="Se déconnecter"
              className="rounded-lg p-2 text-zinc-300 hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-5 w-5" aria-hidden />
            </button>
          </form>
        </div>
      </AppSidebar>

      <main className="mx-auto w-full min-w-0 max-w-5xl p-6 md:p-10">{children}</main>
    </div>
  );
}
