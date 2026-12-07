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
    <aside className="sticky top-0 z-20 flex flex-col gap-4 border-b border-zinc-200 bg-white p-4 md:h-screen md:border-b-0 md:border-r md:p-5">
      <div className="flex items-center justify-between gap-3">
        {brand}
        <button
          type="button"
          onClick={() => setOpenOn(open ? null : pathname)}
          aria-expanded={open}
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          className="rounded-lg p-2 text-zinc-700 hover:bg-zinc-100 md:hidden"
        >
          {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
        </button>
      </div>
      <div className={`${open ? "flex" : "hidden"} min-h-0 flex-1 flex-col gap-4 md:flex`}>{children}</div>
    </aside>
  );
}
