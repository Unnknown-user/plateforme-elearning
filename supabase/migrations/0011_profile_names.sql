-- Étape 11 : prénom et nom séparés dans le profil (les noms composés, « Le Gall », restent entiers).
-- À appliquer dans Supabase (SQL Editor) après 0001 à 0010.
-- La colonne full_name reste la référence d'affichage ; les deux nouvelles colonnes sont facultatives.
-- La création des comptes ne passe par aucune règle d'écriture : elle est faite par le serveur
-- avec la clé « secret », après vérification que la demande vient d'un administrateur.

alter table public.profiles
  add column first_name text check (first_name is null or char_length(first_name) <= 60),
  add column last_name text check (last_name is null or char_length(last_name) <= 60);

-- Reprise de l'existant : le dernier mot du nom complet devient le nom de famille.
update public.profiles set
  last_name = regexp_replace(trim(full_name), '^.*\s', ''),
  first_name = nullif(trim(regexp_replace(trim(full_name), '\S+$', '')), '')
where last_name is null;
