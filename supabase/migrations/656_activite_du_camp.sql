-- WHY: maquette du 21/12 validée par Uriel. « Autour du feu » couvre deux jours (48 h au lieu de 24),
-- et le camp montre « L'activité » : les petits faits des deux derniers jours, une ligne de gélules
-- (visite sur place, énigmes réussies ou manquées, découvertes à distance, lieu ajouté, quête lancée,
-- récit écrit). Une gélule = une personne, une action, un moment ; les énigmes et les découvertes se
-- comptent par personne et par jour, une par une elles couvriraient tout le reste.
-- vie_du_camp() part de la définition live du 21/12 (mig 654), copiée entière : seuls changent
-- l'intervalle des présents et la clé 'activite'.
-- SCHEMA CHECKED (2026-12-21, information_schema) : enigma_responses.user_id, correct, responded_at ;
--   places.id, title, masked, private, nature, author_id, created_at ;
--   places_discovered.user_id, place_id, method, discovered_at ; quetes.id, auteur, marque, cree_le ;
--   recits.id, auteur, masque, created_at.

CREATE FUNCTION public._activite_du_camp()
 RETURNS TABLE(fait text, sorte text, qui varchar, quand timestamptz, sujet text, nombre int)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT a.* FROM (
    -- Une visite sur place ne dit jamais l'heure exacte (Uriel, 21/12) : arrondie à l'heure ici,
    -- l'appli n'écrit que « récemment » (moins de deux heures), « aujourd'hui » ou « hier ».
    SELECT 'visite:' || d.user_id || ':' || d.place_id AS fait, 'visite' AS sorte, d.user_id AS qui,
           date_trunc('hour', d.discovered_at) AS quand, p.title AS sujet, NULL::int AS nombre
    FROM places_discovered d JOIN places p ON p.id = d.place_id
    WHERE d.method = 'gps' AND d.discovered_at > now() - interval '48 hours'
      AND p.masked IS NOT TRUE AND p.private IS NOT TRUE
    UNION ALL
    SELECT 'enigmes:' || r.user_id || ':' || r.correct || ':' || (r.responded_at AT TIME ZONE 'Europe/Paris')::date,
           CASE WHEN r.correct THEN 'enigmes_reussies' ELSE 'enigmes_manquees' END,
           r.user_id, max(r.responded_at), NULL, count(*)::int
    FROM enigma_responses r
    WHERE r.responded_at > now() - interval '48 hours'
    GROUP BY r.user_id, r.correct, (r.responded_at AT TIME ZONE 'Europe/Paris')::date
    UNION ALL
    SELECT 'decouvertes:' || d.user_id || ':' || (d.discovered_at AT TIME ZONE 'Europe/Paris')::date,
           'decouvertes', d.user_id, max(d.discovered_at), NULL, count(*)::int
    FROM places_discovered d JOIN places p ON p.id = d.place_id
    WHERE d.method = 'remote' AND d.discovered_at > now() - interval '48 hours'
      AND p.masked IS NOT TRUE AND p.private IS NOT TRUE
    GROUP BY d.user_id, (d.discovered_at AT TIME ZONE 'Europe/Paris')::date
    UNION ALL
    SELECT 'ajout:' || p.author_id || ':' || p.id, 'ajout', p.author_id, p.created_at, p.title, NULL
    FROM places p
    WHERE p.created_at > now() - interval '48 hours' AND p.nature = 'lieu' AND p.author_id IS NOT NULL
      AND p.masked IS NOT TRUE AND p.private IS NOT TRUE
    UNION ALL
    SELECT 'quete:' || q.id, 'quete', q.auteur, q.cree_le, NULL, NULL
    FROM quetes q
    WHERE q.cree_le > now() - interval '48 hours' AND NOT q.marque
    UNION ALL
    SELECT 'recit:' || r.id, 'recit', r.auteur, r.created_at, NULL, NULL
    FROM recits r
    WHERE r.created_at > now() - interval '48 hours' AND NOT r.masque
  ) a
  ORDER BY a.quand DESC
  LIMIT 20;
$function$;

REVOKE ALL ON FUNCTION public._activite_du_camp() FROM PUBLIC, anon, authenticated;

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
