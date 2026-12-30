-- Etape 14 (3/3) : modele d'attestation personnalisable par l'organisme.
-- A appliquer dans Supabase (SQL Editor) apres 0001 a 0025.
--
-- L'image de signature est rangee dans le bucket PRIVE "course-files" (dossier de l'organisme), pas dans "logos" (public).
-- La modification reste reservee a l'administrateur (regle organizations_update_admin).

alter table public.organizations
  add column certificate_title text check (char_length(certificate_title) <= 80),
  add column certificate_intro text check (char_length(certificate_intro) <= 200),
  add column certificate_footer text check (char_length(certificate_footer) <= 300),
  add column certificate_show_time boolean not null default true,
  add column signature_path text;
