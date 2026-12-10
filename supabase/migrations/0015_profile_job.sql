-- Fonction, service et manager de rattachement d'un salarié.
-- À appliquer dans Supabase (SQL Editor) après 0001 à 0014. Les trois informations sont facultatives.
-- Le manager est un autre membre du MÊME organisme : la clé étrangère composite
-- (manager_id, organization_id) l'impose dans la base, même si le code se trompait.

alter table public.profiles
  add column job_title text check (job_title is null or char_length(job_title) <= 100),
  add column department text check (department is null or char_length(department) <= 100),
  add column manager_id uuid;

alter table public.profiles
  add constraint profiles_id_org_unique unique (id, organization_id);

alter table public.profiles
  add constraint profiles_manager_fk
    foreign key (manager_id, organization_id) references public.profiles (id, organization_id)
    on delete set null (manager_id),
  add constraint profiles_manager_not_self check (manager_id is null or manager_id <> id);

create index profiles_manager_id_idx on public.profiles (manager_id);
