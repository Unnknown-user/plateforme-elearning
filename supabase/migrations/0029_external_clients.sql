-- Option "Nous formons des clients externes" : affiche les conventions (organismes de formation).
-- A appliquer dans Supabase (SQL Editor) apres 0001 a 0028. Modification reservee a l'administrateur.
alter table public.organizations add column trains_external_clients boolean not null default false;
