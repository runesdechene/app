-- WHY: faire le ménage dans « Les envois » (Uriel, 01/12/2026). Un brouillon ou une Missive programmée
--      s'efface pour de bon ; une Missive partie quitte seulement la page : la trace de ses destinataires
--      (missive_envois, effacée en cascade avec elle) doit rester. hub_envois : définition de la 597
--      recopiée entière, avec en plus le filtre sur supprimee_le.

ALTER TABLE public.missives ADD COLUMN supprimee_le timestamptz;

CREATE FUNCTION public.hub_supprimer_missive(p_id bigint)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;
  DELETE FROM missives WHERE id = p_id AND statut IN ('brouillon', 'programmee');
  IF FOUND THEN RETURN; END IF;
  UPDATE missives SET supprimee_le = now() WHERE id = p_id AND statut = 'envoyee';
  IF NOT FOUND THEN PERFORM _refus('Une Missive en cours d’envoi, ou d’une suite, ne se supprime pas ici', 'statut'); END IF;
END;
$function$;

REVOKE ALL ON FUNCTION public.hub_supprimer_missive(bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hub_supprimer_missive(bigint) TO authenticated;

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
   WHERE mi.statut <> 'automatique' AND mi.supprimee_le IS NULL;

  RETURN v_resultat;
END;
$function$;
