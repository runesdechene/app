-- WHY: le lieu atteint par un palier (« Jusqu'à Château de Châteauguay ») s'ouvre d'un toucher,
--      par curiosité (Uriel, 22/12) : la nouvelle donne son id, comme pour un lieu ajouté.
--      Le lieu ajouté donne aussi sa position : « à 12 km » de qui regarde (Uriel, 22/12).
-- _nouvelles_du_camp() part de sa définition de 649 (aucune migration ne l'a réécrite depuis),
-- copiée entière : seul change le `lieu` des hauts faits. vie_du_camp() part de 663, copiée
-- entière : seule s'ajoute 'position'.

CREATE OR REPLACE FUNCTION public._nouvelles_du_camp()
 RETURNS TABLE(fait text, genre text, qui varchar, quand timestamptz, sujet text, nombre int,
               lieu varchar, region text, images json)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  -- Un premier Fragment, un palier de lieux : les hauts faits d'avant.
  -- 664 : le lieu d'un palier, la N-ième découverte (le même ordre que les rangs de _hauts_faits).
  SELECT h.fait, h.genre, h.qui, h.quand, h.sujet, h.palier,
         -- Un lieu masqué ou privé ne donne pas son id : pas de lien (le rang reste celui de
         -- _hauts_faits, qui compte toutes les découvertes).
         CASE WHEN h.genre = 'lieux' THEN (
           SELECT p.id::varchar
           FROM (SELECT d.place_id FROM places_discovered d
                 WHERE d.user_id = h.qui ORDER BY d.discovered_at OFFSET h.palier - 1 LIMIT 1) x
           JOIN places p ON p.id = x.place_id
           WHERE p.masked IS NOT TRUE AND p.private IS NOT TRUE)
         END,
         NULL::text, '[]'::json
  FROM _hauts_faits() h
  UNION ALL
  SELECT 'ajout:' || p.author_id || ':' || p.id, 'ajout', p.author_id, p.created_at, p.title, NULL,
         p.id, COALESCE(p.departement, p.pays),
         CASE WHEN p.images->0->>'url' IS NULL THEN '[]'::json ELSE json_build_array(p.images->0->>'url') END
  FROM places p
  WHERE p.created_at > now() - interval '7 days' AND p.nature = 'lieu' AND p.author_id IS NOT NULL
    AND p.masked IS NOT TRUE AND p.private IS NOT TRUE
  UNION ALL
  -- Les découvertes : une ligne par personne et par jour, trois lieux au moins, et les deux plus
  -- belles récoltes du jour seulement. Une par une, elles couvriraient tout le reste.
  SELECT 'decouvertes:' || j.user_id || ':' || j.jour, 'decouvertes', j.user_id, j.quand, NULL, j.nombre,
         NULL, NULL, array_to_json(j.images[1:3])
  FROM (
    SELECT d.user_id, (d.discovered_at AT TIME ZONE 'Europe/Paris')::date AS jour,
           max(d.discovered_at) AS quand, count(*)::int AS nombre,
           array_agg(p.images->0->>'url' ORDER BY d.discovered_at DESC)
             FILTER (WHERE p.images->0->>'url' IS NOT NULL) AS images,
           row_number() OVER (PARTITION BY (d.discovered_at AT TIME ZONE 'Europe/Paris')::date
                              ORDER BY count(*) DESC, max(d.discovered_at) DESC) AS rang
    FROM places_discovered d JOIN places p ON p.id = d.place_id
    WHERE d.discovered_at > now() - interval '7 days' AND d.method = 'remote'
      AND p.masked IS NOT TRUE AND p.private IS NOT TRUE
    GROUP BY 1, 2
    HAVING count(*) >= 3
  ) j
  WHERE j.rang <= 2;
$function$;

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
      -- Deux jours (656) : passé 24 h, le portrait se désature côté appli.
      SELECT u.id, user_public_name(u.id, u.display_name, u.first_name) AS nom, u.avatar_url AS avatar,
             GREATEST(u.last_login_at, f.vu_a) AS vu_a,
             GREATEST(u.last_login_at, f.vu_a) > now() - interval '10 minutes' AS en_ligne
      FROM users u LEFT JOIN au_feu f ON f.user_id = u.id
      WHERE GREATEST(u.last_login_at, f.vu_a) > now() - interval '48 hours' AND u.supprime_le IS NULL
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
          -- 664 : où est le lieu ajouté, pour dire « à 12 km » à qui regarde.
          'position', (SELECT json_build_object('lat', p.latitude, 'lng', p.longitude)
                       FROM places p WHERE n.genre = 'ajout' AND p.id = n.lieu),
          -- 662 : le type du lieu ajouté (son étiquette principale, comme fiche_lieu) ; 663 : sa couleur.
          'type', (SELECT json_build_object('nom', t.title, 'icone', t.icon, 'couleur', t.color)
                   FROM place_tags pt JOIN tags t ON t.id = pt.tag_id
                   WHERE n.genre = 'ajout' AND pt.place_id::text = n.lieu AND pt.is_primary LIMIT 1),
          -- 662 : qui a réagi, et son émotion (comme les messages, mig 630).
          'reactions', (SELECT COALESCE(json_agg(json_build_object(
                          'id', r.id, 'nom', user_public_name(r.id, r.display_name, r.first_name),
                          'avatar', r.avatar_url, 'emotion', c.emotion)
                          ORDER BY user_public_name(r.id, r.display_name, r.first_name)), '[]')
                        FROM chopes_faits c JOIN users r ON r.id = c.user_id AND r.supprime_le IS NULL
                        WHERE c.fait = n.fait),
          'emotions', _compte_emotions(ARRAY(SELECT c.emotion FROM chopes_faits c WHERE c.fait = n.fait)),
          'mienne', (SELECT c.emotion FROM chopes_faits c WHERE c.fait = n.fait AND c.user_id = v_moi))
          ORDER BY n.quand DESC), '[]')
        FROM nouvelles n JOIN users u ON u.id = n.qui AND u.supprime_le IS NULL),
      'activite', (SELECT COALESCE(json_agg(json_build_object(
          'fait', a.fait, 'sorte', a.sorte, 'quand', a.quand,
          'qui', json_build_object('id', u.id, 'nom', user_public_name(u.id, u.display_name, u.first_name)),
          'sujet', a.sujet, 'nombre', a.nombre)
          ORDER BY a.quand DESC), '[]')
        FROM _activite_du_camp() a JOIN users u ON u.id = a.qui AND u.supprime_le IS NULL)
    )
  );
END;
$function$;
