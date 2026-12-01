-- WHY: echo_reponses() (mig 601) échouait : « missing FROM-clause entry for table "l" ». Le tri nommait l'alias de la
--      colonne JSON (l) au lieu de la table du sous-requête (t). Définition de la 601 recopiée entière, seul le tri change.
--      Éprouvé sur des lignes d'essai dans une transaction annulée : l'ordre (la plus récente en tête) et les champs sont bons.

CREATE OR REPLACE FUNCTION public.echo_reponses()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_resultat jsonb;
BEGIN
  IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;

  SELECT COALESCE(jsonb_agg(t.l ORDER BY t.recu_le DESC), '[]'::jsonb)
    INTO v_resultat
    FROM (
      SELECT jsonb_build_object(
               'id', r.id,
               'de', r.de,
               'nom', COALESCE(NULLIF(trim(u.first_name), ''), r.nom),
               'objet', r.objet,
               'texte', r.texte,
               'genre', r.genre,
               'recu_le', r.recu_le,
               'lu', r.lu,
               'premiere', r.premiere,
               'abonne', COALESCE(u.accord_nouvelles, false),
               'lettre', mi.objet
             ) AS l, r.recu_le
        FROM echo_reponses r
        LEFT JOIN users u ON u.id = r.user_id
        LEFT JOIN missives mi ON mi.id = r.missive_id
       ORDER BY r.recu_le DESC
       LIMIT 300
    ) t;

  RETURN v_resultat;
END;
$function$;
