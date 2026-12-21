-- WHY: sous chaque tête d'« Autour du feu », la maquette du 20/12 dit depuis quand on est passé
-- (« 1 h », « 3 h »). vie_du_camp calcule déjà vu_a sans le renvoyer : il le renvoie. Définition
-- live (651) copiée entière, seule la ligne de 'presents' change.

CREATE OR REPLACE FUNCTION public.vie_du_camp()
 RETURNS json
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  -- L'essai, c'est l'équipe et ses testeurs (621).
  IF NOT _essai_du_camp(v_moi) THEN
    RETURN json_build_object('bientot', true);
  END IF;

  RETURN (
    WITH presents AS (
      -- Toute l'appli, pas le camp seul : l'ouverture d'Explore, ou le dernier passage au camp.
      SELECT u.id, user_public_name(u.id, u.display_name, u.first_name) AS nom, u.avatar_url AS avatar,
             GREATEST(u.last_login_at, f.vu_a) AS vu_a,
             GREATEST(u.last_login_at, f.vu_a) > now() - interval '10 minutes' AS en_ligne
      FROM users u LEFT JOIN au_feu f ON f.user_id = u.id
      WHERE GREATEST(u.last_login_at, f.vu_a) > now() - interval '24 hours' AND u.supprime_le IS NULL
    ),
    nouvelles AS (
      SELECT * FROM _nouvelles_du_camp()
    )
    SELECT json_build_object(
      'presents', (SELECT COALESCE(json_agg(json_build_object(
                     'id', p.id, 'nom', p.nom, 'avatar', p.avatar, 'en_ligne', p.en_ligne,
                     'vu_a', p.vu_a)
                     ORDER BY p.vu_a DESC), '[]')
                   FROM (SELECT * FROM presents ORDER BY vu_a DESC LIMIT 30) p),
      'en_ligne', (SELECT count(*) FROM presents WHERE en_ligne),
      'passes', (SELECT count(*) FROM presents),
      'chiffres', json_build_object(
        'lieux', (SELECT count(*) FROM nouvelles WHERE genre = 'ajout'),
        'decouvertes', (SELECT count(*) FROM places_discovered
                        WHERE discovered_at > now() - interval '7 days' AND method = 'remote'),
        'porteurs', (SELECT count(*) FROM nouvelles WHERE genre = 'fragment')),
      'nouvelles', (SELECT COALESCE(json_agg(json_build_object(
          'fait', n.fait, 'genre', n.genre, 'quand', n.quand,
          'qui', json_build_object('id', u.id,
                   'nom', user_public_name(u.id, u.display_name, u.first_name), 'avatar', u.avatar_url),
          'sujet', n.sujet, 'nombre', n.nombre, 'lieu', n.lieu, 'region', n.region,
          'images', COALESCE(n.images, '[]'),
          'emotions', _compte_emotions(ARRAY(SELECT c.emotion FROM chopes_faits c WHERE c.fait = n.fait)),
          'mienne', (SELECT c.emotion FROM chopes_faits c WHERE c.fait = n.fait AND c.user_id = v_moi))
          ORDER BY n.quand DESC), '[]')
        FROM nouvelles n JOIN users u ON u.id = n.qui AND u.supprime_le IS NULL)
    )
  );
END;
$function$;
