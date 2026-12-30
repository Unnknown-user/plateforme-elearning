-- Etape 14 (2/3) : registre numerote des attestations de fin de formation.
-- A appliquer dans Supabase (SQL Editor) apres 0001 a 0024.
--
-- Regles :
--  * une ligne par personne et par parcours, numero ATT-<annee>-<000001> continu par organisme et par annee ;
--  * une attestation re-telechargee garde son numero et son contenu (copie figee a la premiere emission) ;
--  * ecriture par le serveur seulement (cle secrete), jamais de modification ni de suppression depuis l'application ;
--  * pas de lien de suppression vers les parcours ni les personnes : la preuve reste si ceux-ci sont supprimes.
-- ⚠️ A REVOIR AVANT MISE EN VENTE : duree de conservation et droit a l'effacement (RGPD), a faire depuis l'editeur SQL.

create table public.attestation_register (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  course_id uuid not null,
  learner_id uuid not null,
  year int not null,
  seq int not null,
  number text not null,
  issued_at timestamptz not null default now(),
  record jsonb not null,
  fingerprint text not null check (fingerprint ~ '^[0-9a-f]{64}$'),
  unique (organization_id, year, seq),
  unique (course_id, learner_id)
);

alter table public.attestation_register enable row level security;

create policy "attestation_register_select_admin" on public.attestation_register for select to authenticated
  using (organization_id = public.current_org_id() and public.current_user_role() = 'admin');

revoke insert, update, delete, truncate on public.attestation_register from anon, authenticated, service_role;

-- Attribue le numero (ou renvoie la ligne deja emise). Le verrou evite deux numeros identiques.
create function public.register_attestation(p_org uuid, p_course uuid, p_learner uuid, p_record jsonb, p_fingerprint text)
returns public.attestation_register
language plpgsql security definer set search_path = '' as $$
declare
  v_row public.attestation_register;
  v_year int := extract(year from now() at time zone 'Europe/Paris')::int;
  v_seq int;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_org::text, 0));
  select * into v_row from public.attestation_register where course_id = p_course and learner_id = p_learner;
  if found then
    if v_row.organization_id <> p_org then raise exception 'not_allowed'; end if;
    return v_row;
  end if;
  if not exists (select 1 from public.courses where id = p_course and organization_id = p_org)
     or not exists (select 1 from public.profiles where id = p_learner and organization_id = p_org) then
    raise exception 'not_allowed';
  end if;
  select coalesce(max(seq), 0) + 1 into v_seq from public.attestation_register where organization_id = p_org and year = v_year;
  insert into public.attestation_register (organization_id, course_id, learner_id, year, seq, number, record, fingerprint)
  values (p_org, p_course, p_learner, v_year, v_seq, 'ATT-' || v_year || '-' || lpad(v_seq::text, 6, '0'), p_record, p_fingerprint)
  returning * into v_row;
  return v_row;
end $$;

revoke all on function public.register_attestation(uuid, uuid, uuid, jsonb, text) from public, anon, authenticated;
grant execute on function public.register_attestation(uuid, uuid, uuid, jsonb, text) to service_role;
