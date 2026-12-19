-- Dates limites : un délai en jours, facultatif, sur chaque parcours.
-- À appliquer dans Supabase (SQL Editor) après 0001 à 0017.
--
-- L'échéance d'une personne = début + délai. Le début est son inscription (individuelle ou par un groupe)
-- ou, si elle est plus récente, la date à laquelle le délai a été fixé : activer un délai sur un parcours
-- déjà suivi ne met personne en retard d'un coup. Changer le nombre de jours garde ce point de départ.

alter table public.courses
  add column due_days integer check (due_days is null or due_days between 1 and 730),
  add column due_set_at timestamptz;

-- La date est posée par la base : le code ne peut ni l'oublier ni l'antidater.
create function public.set_due_set_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.due_days is null then
    new.due_set_at := null;
  elsif tg_op = 'INSERT' or old.due_days is null then
    new.due_set_at := now();
  else
    new.due_set_at := old.due_set_at;
  end if;
  return new;
end $$;

create trigger courses_due_set_at
  before insert or update of due_days, due_set_at on public.courses
  for each row execute function public.set_due_set_at();

-- Date d'inscription effective (la plus ancienne des inscriptions individuelle et par groupe), avec les mêmes
-- droits que effective_enrollments : le personnel voit son organisme, un apprenant seulement les siennes.
create function public.enrollment_dates() returns table (course_id uuid, learner_id uuid, enrolled_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select s.course_id, s.learner_id, min(s.enrolled_at)
  from (
    select e.course_id, e.learner_id, e.created_at as enrolled_at
    from public.enrollments e
    where e.organization_id = public.current_org_id() and (public.is_staff() or e.learner_id = auth.uid())
    union all
    select ge.course_id, gm.learner_id, greatest(ge.created_at, gm.created_at)
    from public.group_enrollments ge
    join public.group_members gm on gm.group_id = ge.group_id
    where ge.organization_id = public.current_org_id() and (public.is_staff() or gm.learner_id = auth.uid())
  ) s
  group by s.course_id, s.learner_id
$$;

revoke all on function public.enrollment_dates() from public, anon;
grant execute on function public.enrollment_dates() to authenticated;
