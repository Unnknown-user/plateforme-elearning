-- Date de rattachement d'un salarié à son manager : sert à prévenir le manager sur la plateforme.
-- À appliquer dans Supabase (SQL Editor) après 0001 à 0015.
-- La date est posée par la base elle-même à chaque changement de manager : le code ne peut pas l'oublier.
-- Les rattachements déjà existants n'ont pas de date : ils ne déclenchent pas de notification.

alter table public.profiles add column manager_assigned_at timestamptz;

create function public.set_manager_assigned_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.manager_id is null then
    new.manager_assigned_at := null;
  elsif tg_op = 'INSERT' or new.manager_id is distinct from old.manager_id then
    new.manager_assigned_at := now();
  end if;
  return new;
end $$;

create trigger profiles_manager_assigned_at
  before insert or update of manager_id on public.profiles
  for each row execute function public.set_manager_assigned_at();
