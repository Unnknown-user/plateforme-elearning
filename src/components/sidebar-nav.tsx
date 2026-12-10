"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, GraduationCap, House, Settings, Sparkles, UserCheck, UserPlus, Users, UsersRound, type LucideIcon } from "lucide-react";
import type { MenuIcon, MenuItem } from "@/lib/permissions";

const ICONS: Record<MenuIcon, LucideIcon> = {
  team: UserCheck,
  assistant: Sparkles,
  home: House,
  learner: GraduationCap,
  courses: BookOpen,
  learners: Users,
  groups: UsersRound,
  users: UserPlus,
  settings: Settings,
};

// Menu latéral, sur fond sombre teinté à la couleur de l'organisme. L'élément actif est une pastille blanche.
export function SidebarNav({ items }: { items: MenuItem[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Navigation principale" className="flex gap-1 overflow-x-auto md:flex-col">
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm transition ${
              active ? "bg-white font-semibold text-zinc-900 shadow-md" : "text-zinc-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon className="h-5 w-5 shrink-0" aria-hidden />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
