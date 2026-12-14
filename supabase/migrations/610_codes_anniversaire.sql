-- WHY: un code d'anniversaire unique dans l'e-mail (Écho 1.3.0, « {code} »). Le code naît chez Shopify, créé par
--      la fonction Netlify `anniversaires` (6 h UTC) : la base ne parle pas à Shopify. Elle remplace donc le cron
--      SQL de la 609, qui inscrivait sans code.
--      1. codes_anniversaire : un code par personne et par an (le code, son identifiant Shopify).
--      2. anniversaires_a_coder() : ceux à qui la suite écrirait aujourd'hui (suite allumée, accord, pas supprimé,
--         pas encore de code cette année). En pause, personne : aucun code ne se crée pour rien.
--      3. anniversaire_noter() : note le code et inscrit la personne dans la suite (_inscrire, mig 608).
--      4. echo_valeurs() : le branchement d'Écho, le code des 30 derniers jours de chacun.
--      Un 29 février compte le 28 les années qui n'en ont pas (comme la 609).
-- SCHEMA CHECKED (14/12/2026) : 609 appliquée (cron `anniversaires`, _inscrire_anniversaires) ;
--   portraits(user_id varchar, anniv_jour, anniv_mois) ; echo_personnes(id, accord, supprimee) ; suites(cle, active).

SELECT cron.unschedule('anniversaires');
DROP FUNCTION public._inscrire_anniversaires();

CREATE TABLE public.codes_anniversaire (
  user_id    varchar NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  annee      integer NOT NULL,
  code       text NOT NULL UNIQUE,
  shopify_id text NOT NULL,
  cree_le    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, annee)
);
ALTER TABLE public.codes_anniversaire ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.codes_anniversaire FROM anon, authenticated;

CREATE FUNCTION public.anniversaires_a_coder()
 RETURNS SETOF varchar
 LANGUAGE sql
 STABLE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH j AS (SELECT (now() AT TIME ZONE 'Europe/Paris')::date AS jour)
  SELECT p.user_id
    FROM portraits p
    JOIN echo_personnes u ON u.id = p.user_id
    CROSS JOIN j
   WHERE EXISTS (SELECT 1 FROM suites WHERE cle = 'anniversaire' AND active)
     AND u.accord AND NOT u.supprimee
     AND p.anniv_mois = extract(month FROM j.jour)
     AND (p.anniv_jour = extract(day FROM j.jour)
       -- Le 28 février d'une année sans 29 : ceux du 29.
       OR (p.anniv_mois = 2 AND p.anniv_jour = 29 AND extract(day FROM j.jour) = 28 AND extract(day FROM j.jour + 1) = 1))
     AND NOT EXISTS (SELECT 1 FROM codes_anniversaire c
                      WHERE c.user_id = p.user_id AND c.annee = extract(year FROM j.jour));
$function$;

CREATE FUNCTION public.anniversaire_noter(p_user varchar, p_code text, p_shopify text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO codes_anniversaire (user_id, annee, code, shopify_id)
  VALUES (p_user, extract(year FROM (now() AT TIME ZONE 'Europe/Paris'))::integer, p_code, p_shopify);
  PERFORM _inscrire('anniversaire', p_user);
END;
$function$;

CREATE OR REPLACE FUNCTION public.echo_valeurs(p_personnes varchar[])
 RETURNS TABLE(personne varchar, valeurs jsonb)
 LANGUAGE sql
 STABLE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT DISTINCT ON (c.user_id) c.user_id, jsonb_build_object('code', c.code)
    FROM codes_anniversaire c
   WHERE c.user_id = ANY (p_personnes) AND c.cree_le > now() - interval '30 days'
   ORDER BY c.user_id, c.cree_le DESC;
$function$;

REVOKE ALL ON FUNCTION public.anniversaires_a_coder(), public.anniversaire_noter(varchar, text, text),
  public.echo_valeurs(varchar[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.anniversaires_a_coder(), public.anniversaire_noter(varchar, text, text),
  public.echo_valeurs(varchar[]) TO service_role;
