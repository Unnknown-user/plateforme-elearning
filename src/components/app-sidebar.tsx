"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

/** Menu latéral fixe sur ordinateur ; replié derrière un bouton sur téléphone. */
export function AppSidebar({ brand, children }: { brand: ReactNode; children: ReactNode }) {
  const pathname = usePathname();
  // Le menu se referme de lui-même quand on change de page.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  return (
    // La couleur de l'organisme, assombrie : le texte blanc reste lisible même avec une couleur claire.
    <aside
      style={{ background: "linear-gradient(180deg, color-mix(in srgb, var(--brand) 45%, #09090b), #09090b)" }}
      className="sticky top-0 z-20 flex flex-col gap-4 p-4 text-white md:h-screen md:p-5"
    >
      <div className="flex items-center justify-between gap-3">
        {brand}
        <button
          type="button"
          onClick={() => setOpenOn(open ? null : pathname)}
          aria-expanded={open}
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          className="rounded-lg p-2 text-white hover:bg-white/10 md:hidden"
        >
          {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
        </button>
      </div>
      <div className={`${open ? "flex" : "hidden"} min-h-0 flex-1 flex-col gap-4 md:flex`}>{children}</div>
    </aside>
  );
}
