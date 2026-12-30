-- Securite : l'image de signature n'est plus lisible, deposable ni supprimable par les non-administrateurs.
-- A appliquer dans Supabase (SQL Editor) apres 0001 a 0029.
-- Regles "restrictives" : elles s'ajoutent aux regles existantes du bucket course-files et les limitent,
-- y compris pour les signatures deja deposees. Le serveur les lit avec la cle secrete pour les attestations.

create policy "signature_select_admin_only" on storage.objects as restrictive for select to authenticated
  using (bucket_id <> 'course-files' or name not like '%/signature-%' or public.current_user_role() = 'admin');

create policy "signature_insert_admin_only" on storage.objects as restrictive for insert to authenticated
  with check (bucket_id <> 'course-files' or name not like '%/signature-%' or public.current_user_role() = 'admin');

create policy "signature_update_admin_only" on storage.objects as restrictive for update to authenticated
  using (bucket_id <> 'course-files' or name not like '%/signature-%' or public.current_user_role() = 'admin');

create policy "signature_delete_admin_only" on storage.objects as restrictive for delete to authenticated
  using (bucket_id <> 'course-files' or name not like '%/signature-%' or public.current_user_role() = 'admin');
