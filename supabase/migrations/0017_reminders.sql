-- Relances d'un manager à une personne de son équipe, pour un parcours.
-- À appliquer dans Supabase (SQL Editor) après 0001 à 0016.
-- L'apprenant lit SES relances (affichées dans ses notifications) ; personne ne peut en écrire depuis le
-- navigateur : l'envoi passe par le serveur, qui vérifie que l'auteur est bien le manager de la personne.
-- Le nom de l'auteur est copié dans la relance : un apprenant ne peut pas lire le profil d'un autre.

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  learner_id uuid not null,
  course_id uuid not null,
  sent_by uuid references public.profiles (id) on delete set null,
  sender_name text not null check (char_length(sender_name) <= 120),
  created_at timestamptz not null default now(),
  foreign key (learner_id, organization_id) references public.profiles (id, organization_id) on delete cascade,
  foreign key (course_id, organization_id) references public.courses (id, organization_id) on delete cascade
);
create index reminders_learner_idx on public.reminders (learner_id, created_at desc);

alter table public.reminders enable row level security;

-- Lecture : ses propres relances. Aucune règle d'écriture (insertion par le serveur uniquement).
create policy "reminders_select_own" on public.reminders for select to authenticated
  using (organization_id = public.current_org_id() and learner_id = auth.uid());
