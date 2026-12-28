-- Option « dépôt de fichiers vidéo » : désactivée par défaut, activée par le service client Abiliteam
-- (à la mise en place de la plateforme chez le client, ou sur demande).
-- À appliquer dans Supabase (SQL Editor) après 0001 à 0018.
--
-- Pour activer l'option chez un client, dans l'éditeur SQL :
--   update public.organizations set video_upload_enabled = true where id = '<identifiant de l''organisme>';

alter table public.organizations add column video_upload_enabled boolean not null default false;

-- L'administrateur d'un organisme peut modifier son organisme (nom, logo, couleurs) mais pas cette option :
-- seule une connexion sans personne identifiée (éditeur SQL, clé « secret » côté serveur) peut la changer.
create function public.protect_video_upload_option() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.video_upload_enabled is distinct from old.video_upload_enabled and auth.uid() is not null then
    raise exception 'option_reserved_to_support';
  end if;
  return new;
end $$;

create trigger organizations_protect_video_upload
  before update of video_upload_enabled on public.organizations
  for each row execute function public.protect_video_upload_option();
