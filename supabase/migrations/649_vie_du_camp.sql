-- WHY: le nouveau Campement (Uriel, 20/12/2026, maquette A) : le coin du feu et ses mots ne prenaient
-- pas ; on vient voir l'activité de la plateforme. `vie_du_camp()` rend qui est là, trois chiffres de
-- la semaine et les nouvelles : lieux ajoutés, découvertes, nouveaux Porteurs, paliers. Les sondages
-- viennent de `campement()`, déjà lu. `le_camp()` reste telle quelle pour les applis pas encore à jour
-- (docs/v2/purge-back.md).

-- Les nouvelles des sept derniers jours. `fait` les nomme ; son deuxième morceau est toujours la personne.
CREATE FUNCTION public._nouvelles_du_camp()
 RETURNS TABLE(fait text, genre text, qui varchar, quand timestamptz, sujet text, nombre int,
               lieu varchar, region text, images json)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  -- Un premier Fragment, un palier de lieux : les hauts faits d'avant.
  SELECT h.fait, h.genre, h.qui, h.quand, h.sujet, h.palier, NULL::varchar, NULL::text, '[]'::json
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

CREATE FUNCTION public.vie_du_camp()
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
  IF NOT _au_camp(v_moi) THEN
    RAISE EXCEPTION 'porteur' USING ERRCODE = '42501';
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
                     'id', p.id, 'nom', p.nom, 'avatar', p.avatar, 'en_ligne', p.en_ligne)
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

REVOKE ALL ON FUNCTION public._nouvelles_du_camp() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.vie_du_camp() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.vie_du_camp() TO authenticated;

-- 649 : on réagit à toute nouvelle, plus seulement aux hauts faits. Corps repris de la définition live.
CREATE OR REPLACE FUNCTION public.reagir_au_fait(p_fait text, p_emotion text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  IF NOT _au_camp(v_moi) THEN
    RAISE EXCEPTION 'porteur' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM _nouvelles_du_camp() h WHERE h.fait = p_fait) THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  IF split_part(p_fait, ':', 2) = v_moi THEN
    RAISE EXCEPTION 'On ne réagit pas à son propre haut fait' USING ERRCODE = '22023';
  END IF;
  IF p_emotion IS NULL THEN
    DELETE FROM chopes_faits WHERE fait = p_fait AND user_id = v_moi;
    RETURN;
  END IF;
  IF _emoji_de(p_emotion) IS NULL THEN
    RAISE EXCEPTION 'Émotion inconnue' USING ERRCODE = '22023';
  END IF;
  INSERT INTO chopes_faits (fait, user_id, emotion) VALUES (p_fait, v_moi, p_emotion)
  ON CONFLICT (fait, user_id) DO UPDATE SET emotion = EXCLUDED.emotion;
END;
$function$;
