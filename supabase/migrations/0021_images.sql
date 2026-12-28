-- Images dans les parcours, étape 2 sur 2 : à lancer APRÈS 0020_image_content_type.sql.
-- Contenu « image » (fichier dans le bucket privé course-files, texte alternatif dans body), image de couverture d'un
-- parcours (courses.cover_path), duplication qui copie les images et la couverture.

-- Un contenu contient ce que son type annonce (la règle précédente est retrouvée par son contenu, son nom étant automatique).
do $$
declare v_name text;
begin
  select conname into v_name from pg_constraint
  where conrelid = 'public.contents'::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%file_path is not null%';
  if v_name is not null then execute format('alter table public.contents drop constraint %I', v_name); end if;
end $$;

alter table public.contents add constraint contents_kind_check check (
  (type = 'text' and body is not null)
  or (type = 'video' and url is not null)
  or (type in ('pdf', 'image') and file_path is not null)
);

alter table public.courses add column cover_path text;

-- Le bucket accepte aussi les images (5 Mo maximum côté application ; la limite du bucket reste 10 Mo).
update storage.buckets set allowed_mime_types = array['application/pdf', 'image/png', 'image/jpeg', 'image/webp'] where id = 'course-files';

-- Duplication : copie aussi les images et la couverture (chaque copie a ses propres fichiers).
create or replace function public.duplicate_course(p_course_id uuid) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare
  v_course public.courses%rowtype;
  v_new_course uuid;
  v_module record;
  v_new_module uuid;
  v_content record;
  v_quiz record;
  v_new_quiz uuid;
  v_question record;
  v_new_question uuid;
  v_choice record;
  v_new_choice uuid;
  v_new_path text;
  v_new_cover text;
  v_files jsonb := '[]'::jsonb;
begin
  if not public.is_staff() then raise exception 'not_allowed'; end if;

  select * into v_course from public.courses where id = p_course_id;
  if not found then raise exception 'course_not_found'; end if;

  v_new_cover := null;
  insert into public.courses (organization_id, title, description, objectives, duration_minutes, status, created_by)
  values (v_course.organization_id, left(v_course.title, 108) || ' (copie)', v_course.description,
          v_course.objectives, v_course.duration_minutes, 'draft', auth.uid())
  returning id into v_new_course;

  if v_course.cover_path is not null then
    v_new_cover := v_course.organization_id::text || '/' || v_new_course::text || '/cover-' || gen_random_uuid()::text
                   || coalesce(substring(v_course.cover_path from '\.[A-Za-z0-9]+$'), '');
    update public.courses set cover_path = v_new_cover where id = v_new_course;
    v_files := v_files || jsonb_build_array(jsonb_build_object('from', v_course.cover_path, 'to', v_new_cover));
  end if;

  for v_module in select * from public.modules where course_id = p_course_id order by position, id loop
    insert into public.modules (organization_id, course_id, title, position)
    values (v_module.organization_id, v_new_course, v_module.title, v_module.position)
    returning id into v_new_module;

    for v_content in select * from public.contents where module_id = v_module.id order by position, id loop
      v_new_path := null;
      if v_content.type in ('pdf', 'image') then
        v_new_path := v_content.organization_id::text || '/' || v_new_course::text || '/' || gen_random_uuid()::text
                      || coalesce(substring(v_content.file_path from '\.[A-Za-z0-9]+$'), '');
        v_files := v_files || jsonb_build_array(jsonb_build_object('from', v_content.file_path, 'to', v_new_path));
      end if;
      insert into public.contents (organization_id, module_id, type, title, body, url, file_path, position)
      values (v_content.organization_id, v_new_module, v_content.type, v_content.title, v_content.body,
              v_content.url, v_new_path, v_content.position);
    end loop;

    for v_quiz in select * from public.quizzes where module_id = v_module.id loop
      insert into public.quizzes (organization_id, module_id, title, pass_threshold, max_attempts, show_correction)
      values (v_quiz.organization_id, v_new_module, v_quiz.title, v_quiz.pass_threshold, v_quiz.max_attempts, v_quiz.show_correction)
      returning id into v_new_quiz;

      for v_question in select * from public.questions where quiz_id = v_quiz.id order by position, id loop
        insert into public.questions (organization_id, quiz_id, type, prompt, explanation, position)
        values (v_question.organization_id, v_new_quiz, v_question.type, v_question.prompt, v_question.explanation, v_question.position)
        returning id into v_new_question;

        for v_choice in
          select c.label, c.position, coalesce(k.is_correct, false) as is_correct
          from public.choices c left join public.choice_keys k on k.choice_id = c.id
          where c.question_id = v_question.id order by c.position, c.id
        loop
          insert into public.choices (organization_id, question_id, label, position)
          values (v_question.organization_id, v_new_question, v_choice.label, v_choice.position)
          returning id into v_new_choice;
          insert into public.choice_keys (choice_id, organization_id, is_correct)
          values (v_new_choice, v_question.organization_id, v_choice.is_correct);
        end loop;
      end loop;
    end loop;
  end loop;

  return jsonb_build_object('course_id', v_new_course, 'files', v_files);
end $$;

revoke all on function public.duplicate_course(uuid) from public, anon;
grant execute on function public.duplicate_course(uuid) to authenticated;
