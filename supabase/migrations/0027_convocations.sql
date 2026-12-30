-- Convocations (indicateur 9 de Qualiopi : informer l'apprenant des conditions de la formation).
-- A appliquer dans Supabase (SQL Editor) apres 0001 a 0026.
--
--  * creee automatiquement des qu'une personne est inscrite a un parcours PUBLIE (seule ou par un groupe),
--    ou a la publication d'un parcours ; contenu fige a ce moment-la ;
--  * l'apprenant seul peut accuser reception (fonction acknowledge_convocation) ; personne ne modifie ni ne supprime ;
--  * pas de lien de suppression vers les parcours ni les personnes : la preuve reste.
-- ⚠️ A REVOIR AVANT MISE EN VENTE : conservation et effacement (RGPD) ; performance (recalcul complet a chaque inscription).

create table public.convocations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  course_id uuid not null,
  learner_id uuid not null,
  record jsonb not null,
  convoked_at timestamptz not null default now(),
  acknowledged_at timestamptz,
  unique (course_id, learner_id)
);
create index convocations_org_idx on public.convocations (organization_id);
create index convocations_learner_idx on public.convocations (learner_id);

alter table public.convocations enable row level security;

create policy "convocations_select" on public.convocations for select to authenticated
  using (organization_id = public.current_org_id() and (learner_id = auth.uid() or public.is_staff()));

revoke insert, update, delete, truncate on public.convocations from anon, authenticated, service_role;

create function public.create_missing_convocations() returns void
language sql security definer set search_path = '' as $$
  insert into public.convocations (organization_id, course_id, learner_id, record)
  select c.organization_id, c.id, p.id,
    jsonb_build_object(
      'organizationName', o.name, 'learnerName', p.full_name, 'learnerLastName', p.last_name,
      'courseTitle', c.title, 'objectives', c.objectives, 'plannedMinutes', c.duration_minutes, 'dueDays', c.due_days)
  from (
    select course_id, learner_id from public.enrollments
    union
    select ge.course_id, gm.learner_id from public.group_enrollments ge join public.group_members gm on gm.group_id = ge.group_id
  ) e
  join public.courses c on c.id = e.course_id and c.status = 'published'
  join public.profiles p on p.id = e.learner_id and p.organization_id = c.organization_id and p.role = 'learner'
  join public.organizations o on o.id = c.organization_id
  on conflict (course_id, learner_id) do nothing
$$;

create function public.convocations_after_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.create_missing_convocations();
  return null;
end $$;

create trigger enrollments_convocations after insert on public.enrollments
  for each statement execute function public.convocations_after_change();
create trigger group_enrollments_convocations after insert on public.group_enrollments
  for each statement execute function public.convocations_after_change();
create trigger group_members_convocations after insert on public.group_members
  for each statement execute function public.convocations_after_change();
create trigger courses_convocations after update of status on public.courses
  for each statement execute function public.convocations_after_change();

create function public.acknowledge_convocation(p_id uuid) returns void
language sql security definer set search_path = '' as $$
  update public.convocations set acknowledged_at = now()
  where id = p_id and learner_id = auth.uid() and acknowledged_at is null
$$;

revoke all on function public.create_missing_convocations() from public, anon, authenticated;
revoke all on function public.acknowledge_convocation(uuid) from public, anon;
grant execute on function public.acknowledge_convocation(uuid) to authenticated;

-- Rattrapage des inscriptions existantes.
select public.create_missing_convocations();
