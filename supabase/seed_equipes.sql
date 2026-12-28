-- Données de démonstration FICTIVES : équipes, managers et dates limites.
-- À exécuter après les migrations 0001 à 0018, seed.sql, seed_courses.sql, seed_quizzes.sql et seed_tracking.sql.
-- Ré-exécutable : le rattachement est refait à chaque fois, donc la notification « Nouveau dans votre équipe »
-- redevient visible pour les managers (elle reste affichée 14 jours).
-- Les échéances sont calculées par rapport à AUJOURD'HUI : la démo reste valable quelle que soit la date.
-- Noms accentués écrits en séquences U&'\00e9' pour survivre à tout copier-coller.
--
-- Ce que montre la démo (organisme Institut Horizon) :
--   * Camille Petit (apprenante) est la manager de Thomas Girard et Léa Fontaine : elle voit « Mon équipe ».
--   * Camille est elle-même en retard sur « Accueillir et accompagner un nouvel arrivant » (rappel sur son accueil).
--   * Dans son équipe : Léa a plus que quelques jours, Thomas est en retard sur « Communication écrite professionnelle ».
--   * Paul Berthier (formateur) manage Camille ; Hélène Marchand (administratrice) manage Paul.

-- 1. Fonctions, services et managers (on retire les managers, puis on les remet pour dater le rattachement).
update public.profiles set job_title = v.job_title, department = v.department, manager_id = null
from (values
  ('a1000000-0000-4000-8000-000000000001'::uuid, 'Directrice',               'Direction'),
  ('a1000000-0000-4000-8000-000000000002'::uuid, 'Responsable formation',    'Ressources humaines'),
  ('a1000000-0000-4000-8000-000000000005'::uuid, 'Responsable commerciale',  'Commercial'),
  ('a1000000-0000-4000-8000-000000000004'::uuid, 'Commercial',               'Commercial'),
  ('a1000000-0000-4000-8000-000000000003'::uuid, 'Assistante commerciale',   'Commercial'),
  ('b1000000-0000-4000-8000-000000000001'::uuid, U&'G\00e9rante',            'Direction'),
  ('b1000000-0000-4000-8000-000000000002'::uuid, U&'Responsable p\00e9dagogique', 'Conseil'),
  ('b1000000-0000-4000-8000-000000000003'::uuid, 'Consultante',              'Conseil'),
  ('b1000000-0000-4000-8000-000000000004'::uuid, 'Consultant',               'Conseil')
) as v(id, job_title, department)
where profiles.id = v.id;

update public.profiles set manager_id = v.manager_id
from (values
  ('a1000000-0000-4000-8000-000000000002'::uuid, 'a1000000-0000-4000-8000-000000000001'::uuid), -- Paul -> Hélène
  ('a1000000-0000-4000-8000-000000000005'::uuid, 'a1000000-0000-4000-8000-000000000002'::uuid), -- Camille -> Paul
  ('a1000000-0000-4000-8000-000000000004'::uuid, 'a1000000-0000-4000-8000-000000000005'::uuid), -- Thomas -> Camille
  ('a1000000-0000-4000-8000-000000000003'::uuid, 'a1000000-0000-4000-8000-000000000005'::uuid), -- Léa -> Camille
  ('b1000000-0000-4000-8000-000000000002'::uuid, 'b1000000-0000-4000-8000-000000000001'::uuid), -- Marc -> Nadia
  ('b1000000-0000-4000-8000-000000000003'::uuid, 'b1000000-0000-4000-8000-000000000002'::uuid), -- Inès -> Marc
  ('b1000000-0000-4000-8000-000000000004'::uuid, 'b1000000-0000-4000-8000-000000000002'::uuid)  -- Julien -> Marc
) as v(id, manager_id)
where profiles.id = v.id;

-- 2. Délais des parcours. Le trigger daterait le délai d'aujourd'hui : on le suspend pour poser une date passée
-- (sinon personne ne serait en retard dans la démo).
alter table public.courses disable trigger courses_due_set_at;
update public.courses set due_days = 30, due_set_at = now() - interval '40 days'
  where id = 'c1000000-0000-4000-8000-000000000001'; -- Accueillir et accompagner un nouvel arrivant
update public.courses set due_days = 45, due_set_at = now() - interval '40 days'
  where id = 'c1000000-0000-4000-8000-000000000002';
update public.courses set due_days = 14, due_set_at = now() - interval '40 days'
  where id = 'c1000000-0000-4000-8000-000000000004'; -- Communication écrite professionnelle
alter table public.courses enable trigger courses_due_set_at;

-- 3. Dates d'inscription : elles fixent le départ de chaque délai.
insert into public.enrollments (organization_id, course_id, learner_id)
select c.organization_id, c.id, p.id
from public.courses c
join public.profiles p on p.organization_id = c.organization_id and p.role = 'learner'
where c.status = 'published' and c.organization_id = 'a0000000-0000-4000-8000-000000000001'
on conflict do nothing;

update public.enrollments e set created_at = now() - v.age
from (values
  -- Camille : en retard (30 jours de délai, inscrite il y a 40 jours)
  ('a1000000-0000-4000-8000-000000000005'::uuid, 'c1000000-0000-4000-8000-000000000001'::uuid, interval '40 days'),
  -- Léa : plus que 5 jours
  ('a1000000-0000-4000-8000-000000000003'::uuid, 'c1000000-0000-4000-8000-000000000001'::uuid, interval '25 days'),
  -- Thomas : en retard sur la communication écrite (14 jours de délai), dans les temps sur le deuxième parcours
  ('a1000000-0000-4000-8000-000000000004'::uuid, 'c1000000-0000-4000-8000-000000000004'::uuid, interval '30 days'),
  ('a1000000-0000-4000-8000-000000000004'::uuid, 'c1000000-0000-4000-8000-000000000002'::uuid, interval '20 days')
) as v(learner_id, course_id, age)
where e.learner_id = v.learner_id and e.course_id = v.course_id;
