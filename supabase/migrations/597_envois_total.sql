-- WHY: « Les envois » ne savait pas montrer un envoi en cours : il lui manque le nombre de destinataires
--      préparés (« 250 / 314 »), et « Envoyés » comptait les rebonds sans les dire. hub_envois rend « total »
--      et « rebonds ». Définition live du 26/11/2026 recopiée entière ; seules ces deux lignes (et leurs
--      comptes) sont ajoutées.

CREATE OR REPLACE FUNCTION public.hub_envois()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_resultat jsonb;
BEGIN
  IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
           'id', mi.id,
           'objet', mi.objet,
           'liste', mi.liste,
           'statut', mi.statut,
           'date', COALESCE(mi.envoyee_le, mi.programmee_le, mi.cree_le),
           'total', c.total,
           'envoyes', c.envoyes,
           'rebonds', c.rebonds,
           'echecs', c.echecs,
           'ouverts', c.ouverts,
           'clics', c.clics
         ) ORDER BY COALESCE(mi.envoyee_le, mi.programmee_le, mi.cree_le) DESC), '[]'::jsonb)
    INTO v_resultat
    FROM missives mi
    CROSS JOIN LATERAL (
      SELECT count(*) AS total,
             count(*) FILTER (WHERE e.statut IN ('envoye', 'rebond', 'plainte')) AS envoyes,
             count(*) FILTER (WHERE e.statut = 'rebond') AS rebonds,
             count(*) FILTER (WHERE e.statut = 'echec') AS echecs,
             count(e.ouvert_le) AS ouverts,
             count(e.clique_le) AS clics
        FROM missive_envois e
       WHERE e.missive_id = mi.id
    ) c
   WHERE mi.statut <> 'automatique';

  RETURN v_resultat;
END;
$function$;
