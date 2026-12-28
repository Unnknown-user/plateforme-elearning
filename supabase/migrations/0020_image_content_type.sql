-- Images dans les parcours, étape 1 sur 2 : le nouveau type de contenu « image ».
-- À appliquer dans Supabase (SQL Editor) après 0001 à 0019, SEUL (une valeur d'énumération ajoutée ne peut pas
-- être utilisée dans la même exécution) ; puis lancer 0021_images.sql.
alter type public.content_type add value if not exists 'image';
