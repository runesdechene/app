-- WHY: Écho devient un paquet (@runesdechene/echo, spec 2026-12-13-echo-paquet-design.md). Son socle (607) ne lit
--      plus users ni _liste_membres : il lit ce branchement, qui dit à Écho qui sont les personnes du Hub et ce que
--      sont ses listes. Tout est une traduction à l'identique de ce que les fonctions d'Écho lisaient jusqu'ici :
--      mêmes personnes, mêmes listes, même adresse de réveil. Rien n'est créé ni effacé dans les données.
--      Modèle : modeles/branchement.sql du dépôt echo.
-- SCHEMA CHECKED (2026-12-13, database.types.ts du Hub, généré depuis la prod) :
--   users.id varchar · email_address text NOT NULL · first_name text · accord_nouvelles boolean NOT NULL ·
--   accord_nouvelles_le timestamptz · supprime_le timestamptz ; app_settings.value text ;
--   _liste_membres(text) RETURNS TABLE(user_id varchar) (539, jamais redéfinie).
--   À revérifier contre information_schema avant le db push (la CLI demande un login).

-- 1. Les personnes : la fiche users, sous les noms d'Écho.
CREATE OR REPLACE VIEW public.echo_personnes WITH (security_invoker = true) AS
  SELECT id::varchar AS id,
         email_address::text AS email,
         first_name::text AS prenom,
         accord_nouvelles AS accord,
         accord_nouvelles_le AS accord_le,
         (supprime_le IS NOT NULL) AS supprimee
    FROM public.users;
REVOKE ALL ON public.echo_personnes FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.echo_personnes TO service_role;

-- 2. Les listes, dans l'ordre de « Les listes » (celui de hub_listes jusqu'ici).
CREATE OR REPLACE FUNCTION public.echo_listes()
 RETURNS SETOF text
 LANGUAGE sql
 IMMUTABLE
AS $$ SELECT unnest(ARRAY['tous', 'prospects', 'porteurs', 'meilleurs', 'ambassadeurs']) $$;

-- 3. Les membres d'une liste : ceux de _liste_membres (539), qui reste la règle du Hub.
CREATE OR REPLACE FUNCTION public.echo_liste_membres(p_liste text)
 RETURNS TABLE(personne varchar)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $$ SELECT user_id FROM _liste_membres(p_liste) $$;

-- 4. L'adresse que le réveil appelle : celle qu'il lisait déjà (app_settings, missives_envoi_url).
CREATE OR REPLACE FUNCTION public.echo_url_envoi()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $$ SELECT value FROM app_settings WHERE key = 'missives_envoi_url' $$;

REVOKE ALL ON FUNCTION public.echo_listes(), public.echo_liste_membres(text), public.echo_url_envoi() FROM PUBLIC, anon, authenticated;

-- 5. _is_admin() (219) et _refus(text, text) existent déjà. Les suites (548) et les clés étrangères vers users
--    (539, 548, 601) aussi : rien à ajouter.
