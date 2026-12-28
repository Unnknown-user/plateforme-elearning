-- Etape 14 (1b) : export et recapitulatif des evaluations a chaud, SANS nom (personnel de l'organisme).
-- A appliquer dans Supabase (SQL Editor) apres 0023.

create function public.evaluation_rows()
returns table (course_id uuid, created_at timestamptz, ratings smallint[], recommend boolean, helped text, improve text, has_issue boolean)
language sql stable security definer set search_path = '' as $$
  select e.course_id, e.created_at, e.ratings, e.recommend, e.helped, e.improve, e.issue is not null
  from public.course_evaluations e
  where public.is_staff() and e.organization_id = public.current_org_id()
  order by e.course_id, e.created_at
$$;

revoke all on function public.evaluation_rows() from public, anon;
grant execute on function public.evaluation_rows() to authenticated;
