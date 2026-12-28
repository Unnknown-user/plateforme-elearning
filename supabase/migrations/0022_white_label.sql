-- Marque blanche poussee : adresse de connexion propre a l'organisme et message d'accueil.
-- A appliquer dans Supabase (SQL Editor) apres 0001 a 0021.
--
-- Adresse de connexion : /login/<identifiant>. Elle affiche le nom, le logo, la couleur et le message d'accueil
-- de l'organisme AVANT la connexion. Seules ces informations d'image de marque sont lisibles sans etre connecte
-- (le logo etait deja public) ; rien d'autre n'est expose.

alter table public.organizations
  add column slug text unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 3 and 40),
  add column welcome_title text check (char_length(welcome_title) <= 80),
  add column welcome_text text check (char_length(welcome_text) <= 400);

create function public.login_branding(p_slug text)
returns table (name text, logo_url text, primary_color text, welcome_title text, welcome_text text)
language sql stable security definer set search_path = '' as $$
  select o.name, o.logo_url, o.primary_color, o.welcome_title, o.welcome_text
  from public.organizations o
  where o.slug = lower(p_slug)
$$;

revoke all on function public.login_branding(text) from public;
grant execute on function public.login_branding(text) to anon, authenticated;
