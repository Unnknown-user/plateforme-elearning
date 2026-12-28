-- Etape 14 (1/3) : evaluation a chaud en fin de parcours (indicateur 30 de Qualiopi : recueil des appreciations).
-- A appliquer dans Supabase (SQL Editor) apres 0001 a 0022.
--
-- Regles :
--  * une evaluation par personne et par parcours, facultative, posee par la fonction submit_course_evaluation ;
--  * les reponses sont nominatives dans la base (trace en cas d'audit) mais le personnel ne lit JAMAIS la table :
--    il passe par des fonctions qui renvoient des resultats agreges et des commentaires SANS nom ;
--  * seule exception : la case « difficulte ou reclamation » (evaluation_issues) renvoie le nom, pour pouvoir traiter la demande.

create table public.course_evaluations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  course_id uuid not null,
  learner_id uuid not null,
  ratings smallint[] not null check (
    array_length(ratings, 1) = 7 and ratings <@ array[1, 2, 3, 4, 5]::smallint[]
  ),
  recommend boolean not null,
  helped text check (char_length(helped) <= 1000),
  improve text check (char_length(improve) <= 1000),
  issue text check (char_length(issue) <= 1000),
  issue_handled_at timestamptz,
  created_at timestamptz not null default now(),
  unique (course_id, learner_id),
  foreign key (course_id, organization_id) references public.courses (id, organization_id) on delete cascade,
  foreign key (learner_id, organization_id) references public.profiles (id, organization_id) on delete cascade
);
create index course_evaluations_course_idx on public.course_evaluations (course_id);

alter table public.course_evaluations enable row level security;

-- Une personne relit sa propre evaluation (pour ne pas la lui reproposer). Aucune autre regle : pas d'ecriture directe.
create policy "course_evaluations_select_own" on public.course_evaluations for select to authenticated
  using (learner_id = auth.uid());

create function public.submit_course_evaluation(
  p_course uuid, p_ratings smallint[], p_recommend boolean, p_helped text, p_improve text, p_issue text
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_org uuid := public.current_org_id();
begin
  if auth.uid() is null or public.current_user_role() <> 'learner' then raise exception 'not_allowed'; end if;
  if not public.can_access_course(p_course) then raise exception 'not_allowed'; end if;
  if exists (select 1 from public.course_evaluations where course_id = p_course and learner_id = auth.uid()) then
    raise exception 'already_submitted';
  end if;
  insert into public.course_evaluations (organization_id, course_id, learner_id, ratings, recommend, helped, improve, issue)
  values (v_org, p_course, auth.uid(), p_ratings, p_recommend,
          nullif(btrim(p_helped), ''), nullif(btrim(p_improve), ''), nullif(btrim(p_issue), ''));
end $$;

-- Resultats agreges d'un parcours (personnel de l'organisme).
create function public.evaluation_stats(p_course uuid)
returns table (responses bigint, recommend_yes bigint, averages numeric[])
language sql stable security definer set search_path = '' as $$
  select count(*), count(*) filter (where e.recommend),
         array(select round(avg(e2.ratings[i]), 2) from public.course_evaluations e2, generate_series(1, 7) i
               where e2.course_id = p_course group by i order by i)
  from public.course_evaluations e
  where e.course_id = p_course and public.is_staff() and public.can_access_course(p_course)
$$;

-- Commentaires libres, SANS nom, du plus recent au plus ancien.
create function public.evaluation_comments(p_course uuid)
returns table (created_at timestamptz, helped text, improve text)
language sql stable security definer set search_path = '' as $$
  select e.created_at, e.helped, e.improve
  from public.course_evaluations e
  where e.course_id = p_course and public.is_staff() and public.can_access_course(p_course)
    and (e.helped is not null or e.improve is not null)
  order by e.created_at desc
$$;

-- Difficultes et reclamations signalees : avec le nom, pour pouvoir les traiter.
create function public.evaluation_issues(p_course uuid)
returns table (id uuid, created_at timestamptz, learner_name text, issue text, handled_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select e.id, e.created_at, p.full_name, e.issue, e.issue_handled_at
  from public.course_evaluations e join public.profiles p on p.id = e.learner_id
  where e.course_id = p_course and e.issue is not null and public.is_staff() and public.can_access_course(p_course)
  order by e.issue_handled_at is not null, e.created_at desc
$$;

create function public.handle_evaluation_issue(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'not_allowed'; end if;
  update public.course_evaluations set issue_handled_at = now()
  where id = p_id and organization_id = public.current_org_id() and issue is not null;
end $$;

revoke all on function public.submit_course_evaluation(uuid, smallint[], boolean, text, text, text) from public, anon;
revoke all on function public.evaluation_stats(uuid) from public, anon;
revoke all on function public.evaluation_comments(uuid) from public, anon;
revoke all on function public.evaluation_issues(uuid) from public, anon;
revoke all on function public.handle_evaluation_issue(uuid) from public, anon;
grant execute on function public.submit_course_evaluation(uuid, smallint[], boolean, text, text, text) to authenticated;
grant execute on function public.evaluation_stats(uuid) to authenticated;
grant execute on function public.evaluation_comments(uuid) to authenticated;
grant execute on function public.evaluation_issues(uuid) to authenticated;
grant execute on function public.handle_evaluation_issue(uuid) to authenticated;
