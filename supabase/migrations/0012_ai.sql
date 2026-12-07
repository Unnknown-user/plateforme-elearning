-- Étape IA : clé API Anthropic propre à chaque organisme (facturé directement par Anthropic).
-- À appliquer dans Supabase (SQL Editor) après 0001 à 0011.
-- La table n'a AUCUNE règle d'accès : personne ne peut la lire ni l'écrire depuis le navigateur,
-- quel que soit son rôle. Seul le serveur y accède (clé « secret »), et la valeur y est chiffrée.

create table public.organization_ai_settings (
  organization_id uuid primary key references public.organizations (id) on delete cascade,
  encrypted_key text not null,
  key_hint text not null check (char_length(key_hint) <= 8),
  updated_at timestamptz not null default now()
);
alter table public.organization_ai_settings enable row level security;

-- Pour signaler les parcours préparés par l'IA, qui doivent être relus.
alter table public.courses add column ai_generated boolean not null default false;
