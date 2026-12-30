"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Award, BarChart3, FileSignature, Mail, MessageSquareText } from "lucide-react";

const TABS = [
  { href: "/learners", label: "Suivi", Icon: BarChart3 },
  { href: "/learners/conventions", label: "Conventions", Icon: FileSignature },
  { href: "/learners/convocations", label: "Convocations", Icon: Mail },
  { href: "/learners/evaluations", label: "Évaluations à chaud", Icon: MessageSquareText },
  { href: "/learners/attestations", label: "Attestations", Icon: Award },
];

const ADMIN_ONLY = ["/learners/conventions", "/learners/attestations"];

export function LearnersTabs({ showAdminTabs, showConventions }: { showAdminTabs: boolean; showConventions: boolean }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Rubriques du suivi" className="mb-6 flex flex-wrap gap-1 border-b border-zinc-200">
      {TABS.filter((t) => (showAdminTabs || !ADMIN_ONLY.includes(t.href)) && (showConventions || t.href !== "/learners/conventions")).map(({ href, label, Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium ${
              active ? "border-[var(--brand)] text-zinc-900" : "border-transparent text-zinc-600 hover:border-zinc-300 hover:text-zinc-900"
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden /> {label}
          </Link>
        );
      })}
    </nav>
  );
}
