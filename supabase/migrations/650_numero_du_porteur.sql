-- WHY: la carte « nouveau Porteur » du camp (plan 2026-12-20, tranche 2) montre son numéro :
--      le rang de son premier Fragment visible parmi les premiers Fragments de tous. Il passe dans
--      `palier` (vide jusqu'ici pour un Fragment), que `_nouvelles_du_camp()` rend en `nombre`.
--      Définition live copiée le 21/12, seul le delta `numero` ajouté.

CREATE OR REPLACE FUNCTION public._hauts_faits()
 RETURNS TABLE(fait text, qui character varying, genre text, sujet text, palier integer, quand timestamp with time zone)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH premiers AS (
    SELECT DISTINCT ON (f.user_id) f.user_id, f.unlocked_at, tf.name
    FROM user_fragments f JOIN title_fragments tf ON tf.id = f.fragment_id AND tf.visible
    ORDER BY f.user_id, f.unlocked_at
  ),
  -- 650 : le numéro du Porteur, l'ordre d'arrivée de son premier Fragment.
  numerotes AS (
    SELECT p.*, row_number() OVER (ORDER BY p.unlocked_at, p.user_id)::int AS numero
    FROM premiers p
  ),
  -- Seuls ceux qui ont découvert cette semaine : on ne compte pas les 50 000 lignes pour rien.
  -- 631 : « Porteur ? » une fois par personne, pas une fois par découverte.
  explorateurs AS (
    SELECT x.user_id FROM (
      SELECT DISTINCT d.user_id FROM places_discovered d
      WHERE d.discovered_at > now() - interval '7 days'
    ) x
    WHERE _est_porteur(x.user_id)
  ),
  rangs AS (
    SELECT d.user_id, d.place_id, d.discovered_at,
           row_number() OVER (PARTITION BY d.user_id ORDER BY d.discovered_at) AS rang
    FROM places_discovered d JOIN explorateurs e USING (user_id)
  )
  SELECT 'fragment:' || p.user_id, p.user_id, 'fragment', p.name, p.numero, p.unlocked_at
  FROM numerotes p WHERE p.unlocked_at > now() - interval '7 days'
  UNION ALL
  SELECT 'lieux:' || r.user_id || ':' || r.rang, r.user_id, 'lieux', pl.title, r.rang::int, r.discovered_at
  FROM rangs r JOIN places pl ON pl.id = r.place_id
  WHERE r.discovered_at > now() - interval '7 days' AND r.rang IN (10, 25, 50, 100, 250, 500, 1000);
$function$;
