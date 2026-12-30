-- Conventions de formation signees, deposees par l'administrateur (preuves d'audit).
-- A appliquer dans Supabase (SQL Editor) apres 0001 a 0027.
--
-- Documents commerciaux : bucket PRIVE distinct, lecture et ecriture reservees a l'administrateur
-- (le bucket "course-files" est lisible par tous les membres de l'organisme).
-- Le titre du parcours est recopie : la preuve reste lisible si le parcours est supprime.
-- ⚠️ A REVOIR AVANT MISE EN VENTE : conservation (RGPD), analyse antivirus des fichiers.

create table public.conventions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  course_id uuid not null,
  course_title text not null,
  title text not null check (char_length(title) between 1 and 120),
  signed_on date,
  learner_ids uuid[] not null default '{}',
  file_path text not null,
  created_at timestamptz not null default now()
);
create index conventions_org_idx on public.conventions (organization_id);

alter table public.conventions enable row level security;

create policy "conventions_select_admin" on public.conventions for select to authenticated
  using (organization_id = public.current_org_id() and public.current_user_role() = 'admin');
create policy "conventions_insert_admin" on public.conventions for insert to authenticated
  with check (organization_id = public.current_org_id() and public.current_user_role() = 'admin');
create policy "conventions_delete_admin" on public.conventions for delete to authenticated
  using (organization_id = public.current_org_id() and public.current_user_role() = 'admin');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('conventions', 'conventions', false, 10485760, array['application/pdf'])
on conflict (id) do nothing;

create policy "conventions_files_select_admin" on storage.objects for select to authenticated
  using (bucket_id = 'conventions' and (storage.foldername(name))[1] = public.current_org_id()::text and public.current_user_role() = 'admin');
create policy "conventions_files_insert_admin" on storage.objects for insert to authenticated
  with check (bucket_id = 'conventions' and (storage.foldername(name))[1] = public.current_org_id()::text and public.current_user_role() = 'admin');
create policy "conventions_files_delete_admin" on storage.objects for delete to authenticated
  using (bucket_id = 'conventions' and (storage.foldername(name))[1] = public.current_org_id()::text and public.current_user_role() = 'admin');
