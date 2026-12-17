-- WHY: le coin du feu tardait à chaque ouverture du Campement (Uriel, 17/12). le_camp() prenait
-- 220 ms en moyenne, jusqu'à 5,6 s (pg_stat_statements) : _hauts_faits() demandait « Porteur ? »
-- pour chaque découverte de la semaine (437 lignes, 19 personnes), et le_camp() l'appelait deux
-- fois. La question se pose une fois par personne ; le_camp() lit les hauts faits une fois.
-- Rien ne change dans ce que rendent les deux fonctions.
-- SCHEMA CHECKED (2026-12-17, live) : _hauts_faits() copiée entière (pg_get_functiondef) ;
-- le_camp() = celle de la migration 630, appliquée le jour même.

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
  SELECT 'fragment:' || p.user_id, p.user_id, 'fragment', p.name, NULL::int, p.unlocked_at
  FROM premiers p WHERE p.unlocked_at > now() - interval '7 days'
  UNION ALL
  SELECT 'lieux:' || r.user_id || ':' || r.rang, r.user_id, 'lieux', pl.title, r.rang::int, r.discovered_at
  FROM rangs r JOIN places pl ON pl.id = r.place_id
  WHERE r.discovered_at > now() - interval '7 days' AND r.rang IN (10, 25, 50, 100, 250, 500, 1000);
$function$;

CREATE OR REPLACE FUNCTION public.le_camp()
 RETURNS json
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  -- En attendant l'ouverture (mig 615) : l'équipe seule entre.
  -- 621 : l'essai, c'est l'équipe et ses testeurs.
  IF NOT _essai_du_camp((auth.uid())::text) THEN
    RETURN json_build_object('bientot', true);
  END IF;
  IF NOT _au_camp(v_moi) THEN
    RAISE EXCEPTION 'porteur' USING ERRCODE = '42501';
  END IF;

  RETURN (
    WITH mots AS (
      SELECT * FROM mots_au_camp WHERE created_at > now() - interval '24 hours'
    ),
    conteurs AS (
      SELECT DISTINCT ON (r.auteur) r.auteur, r.id, r.titre
      FROM recits r
      WHERE NOT r.masque AND r.created_at > now() - interval '7 days'
      ORDER BY r.auteur, r.created_at DESC
    ),
    coin AS (
      SELECT u.id,
             user_public_name(u.id, u.display_name, u.first_name) AS nom,
             u.avatar_url AS avatar,
             f.vu_a,
             COALESCE(f.vu_a > now() - interval '5 minutes', false) AS en_ligne,
             c.id AS recit, c.titre AS recit_titre,
             m.texte AS mot, m.voix AS mot_voix,
             -- 622 : qui a réagi à son mot (un nouveau mot repart de zéro), à la vue de tous.
             (SELECT COALESCE(json_agg(json_build_object(
                 'qui', r.qui, 'nom', user_public_name(ru.id, ru.display_name, ru.first_name),
                 'avatar', ru.avatar_url, 'emotion', r.emotion, 'note', r.note, 'moi', r.qui = v_moi)
                 ORDER BY r.quand), '[]')
              FROM reactions_mots r JOIN users ru ON ru.id = r.qui
              WHERE r.auteur = u.id AND r.mot_le = m.created_at AND ru.supprime_le IS NULL) AS reactions,
             -- 630 : les mêmes, comptées par émotion, et la mienne.
             _compte_emotions(ARRAY(SELECT r.emotion FROM reactions_mots r JOIN users ru ON ru.id = r.qui
              WHERE r.auteur = u.id AND r.mot_le = m.created_at AND ru.supprime_le IS NULL)) AS emotions,
             (SELECT r.emotion FROM reactions_mots r
              WHERE r.auteur = u.id AND r.mot_le = m.created_at AND r.qui = v_moi) AS mienne,
             -- 629 : combien lui ont répondu au Registre (canal du Campement), sur ce mot-ci.
             (SELECT count(*) FROM chat_messages cm
              WHERE cm.channel = 'campement' AND cm.retire_le IS NULL
                AND cm.cite->>'auteur' = u.id AND (cm.cite->>'mot_le')::timestamptz = m.created_at) AS reponses
      FROM users u
      LEFT JOIN au_feu f ON f.user_id = u.id AND f.vu_a > now() - interval '24 hours'
      LEFT JOIN conteurs c ON c.auteur = u.id
      LEFT JOIN mots m ON m.auteur = u.id
      WHERE (f.user_id IS NOT NULL OR c.auteur IS NOT NULL OR m.auteur IS NOT NULL)
        AND u.supprime_le IS NULL
    ),
    -- 631 : les hauts faits calculés une fois, pour la liste comme pour le chiffre.
    tous_les_faits AS (
      SELECT * FROM _hauts_faits()
    ),
    faits AS (
      SELECT h.*, user_public_name(u.id, u.display_name, u.first_name) AS nom, u.avatar_url AS avatar,
             _compte_emotions(ARRAY(SELECT c.emotion FROM chopes_faits c WHERE c.fait = h.fait)) AS emotions,
             (SELECT c.emotion FROM chopes_faits c WHERE c.fait = h.fait AND c.user_id = v_moi) AS mienne
      FROM tous_les_faits h JOIN users u ON u.id = h.qui
      ORDER BY h.quand DESC
      LIMIT 10
    )
    SELECT json_build_object(
      'porteur', true,
      -- Les trente premiers ; le nombre dit combien sont passés en tout.
      'coin', (SELECT COALESCE(json_agg(c), '[]') FROM (
                 SELECT * FROM coin
                 ORDER BY en_ligne DESC, recit IS NOT NULL DESC, vu_a DESC NULLS LAST LIMIT 30) c),
      'au_coin', (SELECT count(*) FROM coin),
      'mon_mot', (SELECT json_build_object('texte', texte, 'voix', voix, 'created_at', created_at)
                  FROM mots WHERE auteur = v_moi),
      'chiffres', json_build_object(
        'recits', (SELECT count(*) FROM recits
                   WHERE NOT masque AND created_at > now() - interval '7 days'),
        'emotions', (SELECT count(*) FROM chopes c JOIN recits r ON r.id = c.recit
                   WHERE NOT r.masque AND r.created_at > now() - interval '7 days'),
        'nouveaux', (SELECT count(*) FROM tous_les_faits h WHERE h.genre = 'fragment')),
      'hauts_faits', (SELECT COALESCE(json_agg(json_build_object(
          'fait', f.fait, 'qui', f.qui, 'nom', f.nom, 'avatar', f.avatar, 'genre', f.genre,
          'sujet', f.sujet, 'palier', f.palier, 'quand', f.quand, 'emotions', f.emotions, 'mienne', f.mienne)
          ORDER BY f.quand DESC), '[]') FROM faits f)
    )
  );
END;
$function$;
