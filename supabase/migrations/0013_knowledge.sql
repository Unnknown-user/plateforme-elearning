-- Étape IA 2 : documents de référence de l'assistant interne (règles RH générales, procédures).
-- À appliquer dans Supabase (SQL Editor) après 0001 à 0012.
-- Lisibles par tous les membres de l'organisme ; ajoutés et retirés par l'administrateur seulement.
-- N'y déposer AUCUN dossier individuel ni donnée personnelle. Les questions posées ne sont pas enregistrées.

create table public.knowledge_documents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  body text check (char_length(body) <= 50000),
  file_path text,
  created_at timestamptz not null default now(),
  check ((body is null) <> (file_path is null))
);
create index knowledge_documents_org_idx on public.knowledge_documents (organization_id);
alter table public.knowledge_documents enable row level security;

create policy "knowledge_select_member" on public.knowledge_documents for select to authenticated
  using (organization_id = public.current_org_id());
create policy "knowledge_insert_admin" on public.knowledge_documents for insert to authenticated
  with check (organization_id = public.current_org_id() and public.current_user_role() = 'admin'
    and (file_path is null or file_path like public.current_org_id()::text || '/%'));
create policy "knowledge_delete_admin" on public.knowledge_documents for delete to authenticated
  using (organization_id = public.current_org_id() and public.current_user_role() = 'admin');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('knowledge', 'knowledge', false, 4194304, array['application/pdf'])
on conflict (id) do nothing;

create policy "knowledge_files_select_member" on storage.objects for select to authenticated
  using (bucket_id = 'knowledge' and (storage.foldername(name))[1] = public.current_org_id()::text);
create policy "knowledge_files_insert_admin" on storage.objects for insert to authenticated
  with check (bucket_id = 'knowledge' and (storage.foldername(name))[1] = public.current_org_id()::text and public.current_user_role() = 'admin');
create policy "knowledge_files_delete_admin" on storage.objects for delete to authenticated
  using (bucket_id = 'knowledge' and (storage.foldername(name))[1] = public.current_org_id()::text and public.current_user_role() = 'admin');
