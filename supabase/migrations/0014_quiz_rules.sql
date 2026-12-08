-- Règles de quiz (2026-12-08). À appliquer dans Supabase (SQL Editor), une seule fois, après 0001 à 0013.
--
--  1. Un quiz n'est possible que si TOUS les contenus du parcours sont marqués terminés.
--  2. Toutes les tentatives utilisées sans jamais réussir : le parcours est à reprendre depuis le début
--     (les contenus sont décochés, de nouvelles tentatives sont accordées). Les quiz réussis restent acquis.
--  3. Rien n'est perdu : les tentatives restent, et les contenus décochés sont archivés.
--
-- ⚠️ Effet immédiat : les apprenants déjà bloqués (tentatives épuisées sans réussite) reprennent leur parcours.

create table public.course_restarts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  course_id uuid not null,
  quiz_id uuid not null,
  learner_id uuid not null references public.profiles (id) on delete cascade,
  completions jsonb not null,
  restarted_at timestamptz not null default now(),
  foreign key (course_id, organization_id) references public.courses (id, organization_id) on delete cascade,
  foreign key (quiz_id, organization_id) references public.quizzes (id, organization_id) on delete cascade
);
create index course_restarts_lookup_idx on public.course_restarts (learner_id, course_id);

alter table public.course_restarts enable row level security;
-- Lecture : les siennes (apprenant) ou celles de l'organisme (personnel). Aucune écriture directe.
create policy "course_restarts_select" on public.course_restarts for select to authenticated
  using (organization_id = public.current_org_id() and (public.is_staff() or learner_id = auth.uid()));

-- Fonction interne : personne ne peut l'appeler directement.
create function public.restart_course(p_org uuid, p_course uuid, p_quiz uuid, p_learner uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.course_restarts (organization_id, course_id, quiz_id, learner_id, completions)
  select p_org, p_course, p_quiz, p_learner,
         coalesce(jsonb_agg(jsonb_build_object('content_id', cc.content_id, 'completed_at', cc.completed_at)), '[]'::jsonb)
  from public.content_completions cc
  join public.contents ct on ct.id = cc.content_id
  join public.modules m on m.id = ct.module_id
  where cc.learner_id = p_learner and m.course_id = p_course;

  delete from public.content_completions cc
  using public.contents ct, public.modules m
  where cc.content_id = ct.id and ct.module_id = m.id
    and cc.learner_id = p_learner and m.course_id = p_course;
end $$;
revoke all on function public.restart_course(uuid, uuid, uuid, uuid) from public, anon, authenticated;

create or replace function public.submit_quiz_attempt(p_quiz_id uuid, p_answers jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_org uuid;
  v_role public.user_role;
  v_quiz public.quizzes%rowtype;
  v_course uuid;
  v_since timestamptz;
  v_used integer;
  v_total integer := 0;
  v_points integer := 0;
  v_score integer;
  v_passed boolean;
  v_restarted boolean := false;
  v_review jsonb := '[]'::jsonb;
  q record;
  v_selected uuid[];
  v_correct uuid[];
  v_ok boolean;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;

  select organization_id, role into v_org, v_role from public.profiles where id = v_uid;
  if v_org is null or v_role <> 'learner' then raise exception 'not_allowed'; end if;

  select * into v_quiz from public.quizzes where id = p_quiz_id and organization_id = v_org;
  if not found or not public.quiz_is_published(v_quiz.id) then raise exception 'quiz_not_found'; end if;

  if jsonb_typeof(p_answers) is distinct from 'object' then raise exception 'invalid_answers'; end if;

  select course_id into v_course from public.modules where id = v_quiz.module_id;
  select coalesce(max(restarted_at), '-infinity'::timestamptz) into v_since
    from public.course_restarts where learner_id = v_uid and course_id = v_course;

  -- Seules les tentatives depuis la dernière reprise comptent.
  select count(*) into v_used from public.quiz_attempts
    where quiz_id = v_quiz.id and learner_id = v_uid and created_at > v_since;
  if v_quiz.max_attempts is not null and v_used >= v_quiz.max_attempts then
    raise exception 'attempts_exhausted';
  end if;

  if exists (
    select 1 from public.contents ct
    join public.modules m on m.id = ct.module_id
    where m.course_id = v_course
      and not exists (select 1 from public.content_completions cc where cc.content_id = ct.id and cc.learner_id = v_uid)
  ) then
    raise exception 'contents_not_done';
  end if;

  for q in select id, explanation from public.questions where quiz_id = v_quiz.id order by position, id loop
    v_total := v_total + 1;

    select coalesce(array_agg(k.choice_id order by k.choice_id), '{}'::uuid[]) into v_correct
      from public.choice_keys k join public.choices c on c.id = k.choice_id
      where c.question_id = q.id and k.is_correct;

    -- On ne retient que les choix qui appartiennent bien à cette question.
    select coalesce(array_agg(distinct c.id order by c.id), '{}'::uuid[]) into v_selected
      from public.choices c
      where c.question_id = q.id
        and c.id::text in (
          select jsonb_array_elements_text(
            case when jsonb_typeof(p_answers -> q.id::text) = 'array' then p_answers -> q.id::text else '[]'::jsonb end));

    v_ok := cardinality(v_correct) > 0 and v_selected = v_correct;
    if v_ok then v_points := v_points + 1; end if;

    v_review := v_review || jsonb_build_array(jsonb_build_object(
      'question_id', q.id, 'correct', v_ok, 'correct_choice_ids', to_jsonb(v_correct), 'explanation', q.explanation));
  end loop;

  if v_total = 0 then raise exception 'empty_quiz'; end if;

  v_score := round(v_points * 100.0 / v_total);
  v_passed := v_score >= v_quiz.pass_threshold;

  insert into public.quiz_attempts (organization_id, quiz_id, learner_id, score_percent, points, max_points, passed, answers)
  values (v_org, v_quiz.id, v_uid, v_score, v_points, v_total, v_passed, p_answers);

  -- Dernière tentative échouée, et quiz jamais réussi : reprise du parcours.
  if v_quiz.max_attempts is not null and v_used + 1 >= v_quiz.max_attempts
     and not exists (select 1 from public.quiz_attempts where quiz_id = v_quiz.id and learner_id = v_uid and passed) then
    perform public.restart_course(v_org, v_course, v_quiz.id, v_uid);
    v_restarted := true;
  end if;

  return jsonb_build_object(
    'score_percent', v_score, 'points', v_points, 'max_points', v_total, 'passed', v_passed,
    'attempts_used', v_used + 1, 'attempts_max', v_quiz.max_attempts, 'restarted', v_restarted,
    'review', case when v_quiz.show_correction then v_review else null end);
end $$;

-- Reprise de l'existant : les apprenants déjà bloqués.
do $$
declare r record;
begin
  for r in
    select qz.organization_id, m.course_id, qz.id as quiz_id, a.learner_id
    from public.quiz_attempts a
    join public.quizzes qz on qz.id = a.quiz_id
    join public.modules m on m.id = qz.module_id
    where qz.max_attempts is not null
    group by qz.organization_id, m.course_id, qz.id, a.learner_id, qz.max_attempts
    having count(*) >= qz.max_attempts and not bool_or(a.passed)
  loop
    perform public.restart_course(r.organization_id, r.course_id, r.quiz_id, r.learner_id);
  end loop;
end $$;
