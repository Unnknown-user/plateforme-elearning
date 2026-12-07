-- Étape IA 2 : documents de référence de l'assistant interne (règlement intérieur, convention, procédures).
-- À appliquer dans Supabase (SQL Editor) après 0001 à 0012.
-- Chaque document est découpé en passages : seuls les passages utiles à une question sont envoyés à l'IA.
-- Lisibles par tous les membres de l'organisme ; ajoutés et retirés par l'administrateur seulement.
-- N'y déposer AUCUN dossier individuel ni donnée personnelle. Les questions posées ne sont pas enregistrées.

create table public.knowledge_documents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  created_at timestamptz not null default now(),
  unique (id, organization_id)
);
create index knowledge_documents_org_idx on public.knowledge_documents (organization_id);

create table public.knowledge_passages (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null,
  organization_id uuid not null,
  position integer not null,
  page integer,
  content text not null check (char_length(content) between 1 and 2000),
  search tsvector generated always as (to_tsvector('french'::regconfig, content)) stored,
  foreign key (document_id, organization_id) references public.knowledge_documents (id, organization_id) on delete cascade
);
create index knowledge_passages_search_idx on public.knowledge_passages using gin (search);
create index knowledge_passages_document_idx on public.knowledge_passages (document_id);

alter table public.knowledge_documents enable row level security;
alter table public.knowledge_passages enable row level security;

create policy "knowledge_select_member" on public.knowledge_documents for select to authenticated
  using (organization_id = public.current_org_id());
create policy "knowledge_insert_admin" on public.knowledge_documents for insert to authenticated
  with check (organization_id = public.current_org_id() and public.current_user_role() = 'admin');
create policy "knowledge_delete_admin" on public.knowledge_documents for delete to authenticated
  using (organization_id = public.current_org_id() and public.current_user_role() = 'admin');

create policy "passages_select_member" on public.knowledge_passages for select to authenticated
  using (organization_id = public.current_org_id());
create policy "passages_insert_admin" on public.knowledge_passages for insert to authenticated
  with check (organization_id = public.current_org_id() and public.current_user_role() = 'admin');

-- Recherche des passages utiles, dans les documents ET les textes des formations publiées.
-- « security invoker » : les règles d'accès de la personne s'appliquent (un apprenant ne
-- retrouve que les formations auxquelles il est inscrit).
create function public.search_knowledge(p_query text, p_limit integer)
returns table (source text, content text)
language sql stable security invoker set search_path = '' as $$
  with q as (
    -- Un passage convient dès qu'il contient L'UN des mots (et non tous).
    select replace(plainto_tsquery('french'::regconfig, p_query)::text, ' & ', ' | ')::tsquery as query
  ),
  candidates as (
    select d.title || coalesce(' (page ' || p.page || ')', '') as source, p.content, ts_rank(p.search, q.query, 1) as rank
    from public.knowledge_passages p
    join public.knowledge_documents d on d.id = p.document_id, q
    where p.search @@ q.query
    union all
    select 'Formation : ' || c.title, ct.title || E'\n' || left(ct.body, 2000),
           ts_rank(to_tsvector('french'::regconfig, ct.title || ' ' || ct.body), q.query, 1)
    from public.contents ct
    join public.modules m on m.id = ct.module_id
    join public.courses c on c.id = m.course_id, q
    where c.status = 'published' and ct.body is not null
      and to_tsvector('french'::regconfig, ct.title || ' ' || ct.body) @@ q.query
  )
  select source, content from candidates order by rank desc limit least(greatest(p_limit, 1), 20)
$$;
revoke all on function public.search_knowledge(text, integer) from public, anon;
grant execute on function public.search_knowledge(text, integer) to authenticated;
