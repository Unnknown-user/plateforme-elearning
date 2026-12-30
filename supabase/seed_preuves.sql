-- Donnees de demonstration FICTIVES des preuves : convocations datees et evaluations a chaud.
-- A executer apres seed_tracking.sql et seed_equipes.sql (migrations 0001 a 0030). Re-executable.
-- Les attestations ne sont pas creees ici : la plateforme les emet a l'ouverture de l'onglet « Attestations »,
-- avec le modele et la signature du moment.
-- Textes accentues ecrits en sequences U&'\00e9' pour survivre a tout copier-coller.

select public.create_missing_convocations();

-- Convocations datees deux jours avant la premiere activite (sinon a la date d'inscription), toutes non confirmees.
update public.convocations c set
  convoked_at = coalesce(
    (select t.first_seen_at - interval '2 days' from public.course_time t where t.course_id = c.course_id and t.learner_id = c.learner_id),
    (select e.created_at from public.enrollments e where e.course_id = c.course_id and e.learner_id = c.learner_id),
    c.convoked_at),
  acknowledged_at = null
where c.organization_id in ('a0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000002');

-- Reception confirmee par les personnes qui ont commence, sauf Camille sur le premier parcours (a montrer).
update public.convocations c set acknowledged_at = c.convoked_at + interval '1 day'
where c.organization_id in ('a0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000002')
  and exists (select 1 from public.course_time t where t.course_id = c.course_id and t.learner_id = c.learner_id)
  and not (c.learner_id = 'a1000000-0000-4000-8000-000000000005' and c.course_id = 'c1000000-0000-4000-8000-000000000001');

-- Evaluations a chaud (Lea n'en a pas : elle peut la remplir pendant la demo).
insert into public.course_evaluations (organization_id, course_id, learner_id, ratings, recommend, helped, improve, issue, created_at)
select p.organization_id, v.course_id, v.learner_id, v.ratings, v.recommend, v.helped, v.improve, v.issue, v.created_at
from (values
  ('a1000000-0000-4000-8000-000000000004'::uuid, 'c1000000-0000-4000-8000-000000000001'::uuid,
   array[5,5,4,5,4,4,5]::smallint[], true,
   U&'Des exemples concrets, faciles \00e0 r\00e9utiliser.', U&'Ajouter une fiche r\00e9capitulative \00e0 t\00e9l\00e9charger.', null::text,
   '2026-09-15 11:30+00'::timestamptz),
  ('a1000000-0000-4000-8000-000000000005'::uuid, 'c1000000-0000-4000-8000-000000000004'::uuid,
   array[4,4,3,4,3,4,4]::smallint[], true,
   U&'Le rythme : je l''ai suivie en plusieurs fois.', null::text, U&'La vid\00e9o ne s''affichait pas sur mon t\00e9l\00e9phone.',
   '2026-09-30 11:00+00'::timestamptz),
  ('b1000000-0000-4000-8000-000000000003'::uuid, 'c2000000-0000-4000-8000-000000000001'::uuid,
   array[4,5,4,4,5,4,4]::smallint[], true,
   U&'Le quiz aide \00e0 v\00e9rifier ce qu''on a retenu.', null::text, null::text,
   '2026-09-18 11:00+00'::timestamptz)
) as v(learner_id, course_id, ratings, recommend, helped, improve, issue, created_at)
join public.profiles p on p.id = v.learner_id
join public.courses k on k.id = v.course_id and k.organization_id = p.organization_id
on conflict (course_id, learner_id) do nothing;
