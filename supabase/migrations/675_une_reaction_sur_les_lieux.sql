-- WHY: Uriel (24/12) : une réaction partout, aussi sur les lieux.
--   1. Les émotions : ❤️ remplace 😗, 😔 part (les 😗 posés deviennent ❤️, les 😔 deviennent 😢).
--   2. Les cœurs d'un lieu, à volonté depuis la 384, deviennent une réaction par compte : le
--      compteur revient à 1 (389 cœurs en trop disparaissent), chaque cœur devient 👏.
--   3. Réagir à la nouvelle d'un lieu ajouté, c'est réagir au lieu : ses réactions passent sur la
--      fiche, et le camp lit les réactions d'un ajout dans `coeurs_lieu`.
--   4. Les trous de l'audit du 24/12 : réagir à un haut fait, une annonce, un vœu ou un mot au camp
--      prévient l'auteur (une notification `salut`, une fois par personne) ; `aimer_lieu` ne fait
--      plus échouer le geste si la notification casse.
--
-- SCHEMA CHECKED (2026-12-24, live, mig 674) : coeurs_lieu(place_id varchar, user_id varchar, nombre
-- int, premier_le, dernier_le, PK (place_id, user_id)) ; chopes_faits(fait text, user_id varchar,
-- nombre int, emotion text, PK (fait, user_id)) ; CHECK _emoji_de(emotion) sur chopes, chopes_faits,
-- saluts, reactions_mots (recits.emotion a sa propre liste, où « songeur » reste) ; places(id,
-- author_id, title) ; place_description_revisions(place_id, edited_by) ; notify(text, text, jsonb) ;
-- _compte_emotions(text[]) ; _lieu_visible(text) ; les faits 'ajout:<auteur>:<lieu>' de
-- _nouvelles_du_camp() ; le_camp, vie_du_camp, reagir_au_fait, aimer_lieu, coeurs_du_lieu,
-- reagir_a_l_annonce, reagir_au_voeu, reagir_au_mot copiés du live.

-- 1. Les émotions.
CREATE OR REPLACE FUNCTION public._emoji_de(p_emotion text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
  SELECT CASE p_emotion
    WHEN 'applaudir' THEN '👏'
    WHEN 'amuse' THEN '😂' WHEN 'coeur' THEN '❤️' WHEN 'surpris' THEN '😮'
    WHEN 'triste' THEN '😢' WHEN 'emu' THEN '🥺' WHEN 'merci' THEN '🙏' WHEN 'emerveille' THEN '🤩'
  END;
$function$;

UPDATE chopes SET emotion = CASE emotion WHEN 'bisou' THEN 'coeur' ELSE 'triste' END
WHERE emotion IN ('bisou', 'songeur');
UPDATE chopes_faits SET emotion = CASE emotion WHEN 'bisou' THEN 'coeur' ELSE 'triste' END
WHERE emotion IN ('bisou', 'songeur');
UPDATE saluts SET emotion = CASE emotion WHEN 'bisou' THEN 'coeur' ELSE 'triste' END
WHERE emotion IN ('bisou', 'songeur');
UPDATE reactions_mots SET emotion = CASE emotion WHEN 'bisou' THEN 'coeur' ELSE 'triste' END
WHERE emotion IN ('bisou', 'songeur');

-- 2. Une réaction par compte sur un lieu.
UPDATE coeurs_lieu SET nombre = 1 WHERE nombre > 1;
ALTER TABLE public.coeurs_lieu
  ADD COLUMN emotion text NOT NULL DEFAULT 'applaudir' CHECK (public._emoji_de(emotion) IS NOT NULL),
  ADD CONSTRAINT coeurs_lieu_une_seule CHECK (nombre = 1);

-- 3. Les réactions déjà posées sur la nouvelle d'un ajout passent sur le lieu (celle de la fiche
--    garde sa place si les deux existent), jamais sur son propre lieu.
INSERT INTO coeurs_lieu (place_id, user_id, emotion)
SELECT split_part(c.fait, ':', 3), c.user_id, c.emotion
FROM chopes_faits c JOIN places p ON p.id = split_part(c.fait, ':', 3)
WHERE c.fait LIKE 'ajout:%' AND p.author_id IS DISTINCT FROM c.user_id
ON CONFLICT (place_id, user_id) DO NOTHING;
DELETE FROM chopes_faits WHERE fait LIKE 'ajout:%';

-- Les réactions d'un fait : celles d'un ajout sont celles du lieu.
CREATE FUNCTION public._reactions_du_fait(p_fait text)
 RETURNS TABLE (user_id varchar, emotion text)
 LANGUAGE sql
 STABLE
AS $function$
  SELECT c.user_id, c.emotion FROM chopes_faits c WHERE c.fait = p_fait AND p_fait NOT LIKE 'ajout:%'
  UNION ALL
  SELECT c.user_id, c.emotion FROM coeurs_lieu c
  WHERE p_fait LIKE 'ajout:%' AND c.place_id = split_part(p_fait, ':', 3);
$function$;

-- 4. Prévenir l'auteur d'une réaction, une fois par personne et par objet ; jamais soi-même, et une
--    notification en panne ne fait pas échouer la réaction.
CREATE FUNCTION public._prevenir_d_une_reaction(p_auteur text, p_evenement text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  IF p_auteur IS NULL OR p_auteur = v_moi THEN
    RETURN;
  END IF;
  IF EXISTS (SELECT 1 FROM notifications n
             WHERE n.recipient_id = p_auteur AND n.type = 'salut'
               AND n.data->>'evenement' = p_evenement AND n.data->>'actorId' = v_moi) THEN
    RETURN;
  END IF;
  PERFORM notify(p_auteur, 'salut', jsonb_build_object(
    'actorId', v_moi, 'evenement', p_evenement,
    'actorName', (SELECT user_public_name(u.id, u.display_name, u.first_name) FROM users u WHERE u.id = v_moi)));
EXCEPTION WHEN others THEN
  RAISE WARNING '_prevenir_d_une_reaction : notification en échec (%)', SQLERRM;
END;
$function$;

-- Réagir à un lieu (sans émotion : retirer sa réaction). La première réaction de quelqu'un
-- prévient ceux qui ont fait le lieu, comme le premier cœur d'avant (`like_contribution`).
CREATE FUNCTION public.reagir_au_lieu(p_id text, p_emotion text DEFAULT NULL)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_auteur text;
  v_titre text;
  v_premiere boolean;
  v_qui text;
  v_nom text;
BEGIN
  IF v_moi IS NULL THEN
    RAISE EXCEPTION 'Connexion requise' USING ERRCODE = '42501';
  END IF;
  IF NOT public._lieu_visible(p_id) THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  SELECT author_id, title INTO v_auteur, v_titre FROM places WHERE id = p_id;
  IF v_auteur = v_moi THEN
    RAISE EXCEPTION 'On ne réagit pas à son propre lieu' USING ERRCODE = '22023';
  END IF;
  IF p_emotion IS NULL THEN
    DELETE FROM coeurs_lieu WHERE place_id = p_id AND user_id = v_moi;
    RETURN;
  END IF;
  IF _emoji_de(p_emotion) IS NULL THEN
    RAISE EXCEPTION 'Émotion inconnue' USING ERRCODE = '22023';
  END IF;

  v_premiere := NOT EXISTS (SELECT 1 FROM coeurs_lieu WHERE place_id = p_id AND user_id = v_moi);
  INSERT INTO coeurs_lieu (place_id, user_id, emotion) VALUES (p_id, v_moi, p_emotion)
  ON CONFLICT (place_id, user_id) DO UPDATE SET emotion = EXCLUDED.emotion, dernier_le = now();

  -- Retirer puis remettre sa réaction ne renotifie pas.
  IF v_premiere AND NOT EXISTS (SELECT 1 FROM notifications n
                                WHERE n.type = 'like_contribution' AND n.data->>'actorId' = v_moi
                                  AND n.data->>'placeId' = p_id) THEN
    BEGIN
      SELECT user_public_name(u.id, u.display_name, u.first_name) INTO v_nom FROM users u WHERE u.id = v_moi;
      FOR v_qui IN
        SELECT v_auteur WHERE v_auteur IS NOT NULL
        UNION
        SELECT r.edited_by FROM place_description_revisions r WHERE r.place_id = p_id
      LOOP
        IF v_qui <> v_moi THEN
          PERFORM notify(v_qui, 'like_contribution', jsonb_build_object(
            'actorName', v_nom, 'actorId', v_moi, 'placeTitle', v_titre, 'placeId', p_id,
            'contributionType', 'description'));
        END IF;
      END LOOP;
    EXCEPTION WHEN others THEN
      RAISE WARNING 'reagir_au_lieu : notification en échec (%)', SQLERRM;
    END;
  END IF;
END;
$function$;

CREATE OR REPLACE FUNCTION public.aimer_lieu(p_id text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  IF v_moi IS NULL THEN
    RAISE EXCEPTION 'Connexion requise' USING ERRCODE = '42501';
  END IF;
  IF NOT public._lieu_visible(p_id) THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  -- 675 : un cœur par compte, devenu un applaudissement ; « Sur les chemins » l'appelle encore.
  IF NOT EXISTS (SELECT 1 FROM coeurs_lieu WHERE place_id = p_id AND user_id = v_moi) THEN
    PERFORM reagir_au_lieu(p_id, 'applaudir');
  END IF;

  RETURN json_build_object(
    'total', (SELECT COALESCE(sum(nombre), 0) FROM coeurs_lieu WHERE place_id = p_id),
    'miens', 1);
END;
$function$;

CREATE OR REPLACE FUNCTION public.coeurs_du_lieu(p_id text)
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT CASE WHEN NOT public._lieu_visible(p_id) THEN NULL ELSE json_build_object(
    'total', (SELECT COALESCE(sum(nombre), 0) FROM coeurs_lieu WHERE place_id = p_id),
    'miens', (SELECT COALESCE(sum(nombre), 0) FROM coeurs_lieu
              WHERE place_id = p_id AND user_id = (auth.uid())::text),
    'gens', (SELECT COALESCE(json_agg(json_build_object(
                'id', u.id, 'nom', user_public_name(u.id, u.display_name, u.first_name),
                'avatar', u.avatar_url, 'nombre', c.nombre)
              ORDER BY c.nombre DESC, c.dernier_le DESC), '[]'::json)
             FROM (SELECT * FROM coeurs_lieu WHERE place_id = p_id
                   ORDER BY nombre DESC, dernier_le DESC LIMIT 100) c
             JOIN users u ON u.id = c.user_id),
    -- 675 : les réactions, comme partout : qui et son émotion, combien de chaque, et la mienne.
    'reactions', (SELECT COALESCE(json_agg(json_build_object(
                    'id', u.id, 'nom', user_public_name(u.id, u.display_name, u.first_name),
                    'avatar', u.avatar_url, 'emotion', c.emotion) ORDER BY c.premier_le), '[]'::json)
                  FROM coeurs_lieu c JOIN users u ON u.id = c.user_id AND u.supprime_le IS NULL
                  WHERE c.place_id = p_id),
    'emotions', _compte_emotions(ARRAY(SELECT c.emotion FROM coeurs_lieu c WHERE c.place_id = p_id)),
    'mienne', (SELECT c.emotion FROM coeurs_lieu c WHERE c.place_id = p_id AND c.user_id = (auth.uid())::text)
  ) END;
$function$;

CREATE OR REPLACE FUNCTION public.reagir_au_fait(p_fait text, p_emotion text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_qui text := split_part(p_fait, ':', 2);
BEGIN
  IF NOT EXISTS (SELECT 1 FROM _nouvelles_du_camp() h WHERE h.fait = p_fait) THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  IF v_qui = v_moi THEN
    RAISE EXCEPTION 'On ne réagit pas à son propre haut fait' USING ERRCODE = '22023';
  END IF;
  -- 675 : réagir à l'ajout d'un lieu, c'est réagir au lieu : la fiche et la nouvelle comptent ensemble.
  IF p_fait LIKE 'ajout:%' THEN
    PERFORM reagir_au_lieu(split_part(p_fait, ':', 3), p_emotion);
    RETURN;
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
  -- 675 : l'Explorateur du haut fait est prévenu (un Fragment, lui, n'a pas d'auteur).
  PERFORM _prevenir_d_une_reaction((SELECT u.id FROM users u WHERE u.id = v_qui), 'fait:' || p_fait);
END;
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
  IF NOT _au_camp(v_moi) THEN
    RAISE EXCEPTION 'porteur' USING ERRCODE = '42501';
  END IF;

  RETURN (
    WITH mots AS (
      SELECT * FROM mots_au_camp WHERE created_at > now() - interval '24 hours'
    ),
    conteurs AS (
      -- 648 : un sondage seul compte comme dernière publication ; officiel, il n'est pas de son auteur.
      SELECT DISTINCT ON (r.auteur) r.auteur, r.id, COALESCE(r.titre, s.question) AS titre,
             r.titre IS NULL AS sondage, r.created_at
      FROM recits r LEFT JOIN sondages s ON s.recit = r.id
      WHERE NOT r.masque AND r.created_at > now() - interval '7 days'
        AND NOT (r.titre IS NULL AND s.officiel)
      ORDER BY r.auteur, r.created_at DESC
    ),
    coin AS (
      SELECT u.id,
             user_public_name(u.id, u.display_name, u.first_name) AS nom,
             u.avatar_url AS avatar,
             f.vu_a,
             COALESCE(f.vu_a > now() - interval '5 minutes', false) AS en_ligne,
             c.id AS recit, c.titre AS recit_titre, c.sondage AS recit_sondage,
             m.texte AS mot, m.voix AS mot_voix,
             -- 634 : sa dernière publication, mot ou récit, pour l'ordre du coin.
             GREATEST(m.created_at, c.created_at) AS publie_le,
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
             _compte_emotions(ARRAY(SELECT c.emotion FROM _reactions_du_fait(h.fait) c)) AS emotions,
             (SELECT c.emotion FROM _reactions_du_fait(h.fait) c WHERE c.user_id = v_moi) AS mienne
      FROM tous_les_faits h JOIN users u ON u.id = h.qui
      ORDER BY h.quand DESC
      LIMIT 10
    )
    SELECT json_build_object(
      'porteur', true,
      -- Les trente premiers ; le nombre dit combien sont passés en tout.
      -- 634 : en ligne d'abord, puis la publication la plus récente (un récit compte comme un mot),
      -- puis le dernier passage.
      'coin', (SELECT COALESCE(json_agg(c), '[]') FROM (
                 SELECT * FROM coin
                 ORDER BY en_ligne DESC, publie_le DESC NULLS LAST, vu_a DESC NULLS LAST LIMIT 30) c),
      'au_coin', (SELECT count(*) FROM coin),
      'mon_mot', (SELECT json_build_object('texte', texte, 'voix', voix, 'created_at', created_at)
                  FROM mots WHERE auteur = v_moi),
      'chiffres', json_build_object(
        'recits', (SELECT count(*) FROM recits
                   WHERE NOT masque AND titre IS NOT NULL AND created_at > now() - interval '7 days'),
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

CREATE OR REPLACE FUNCTION public.vie_du_camp()
 RETURNS json
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN

  RETURN (
    WITH presents AS (
      -- Toute l'appli, pas le camp seul : l'ouverture d'Explore, ou le dernier passage au camp.
      -- Deux jours (656) : passé 24 h, le portrait se désature côté appli.
      SELECT u.id, user_public_name(u.id, u.display_name, u.first_name) AS nom, u.avatar_url AS avatar,
             GREATEST(u.last_login_at, f.vu_a) AS vu_a,
             GREATEST(u.last_login_at, f.vu_a) > now() - interval '10 minutes' AS en_ligne,
             -- 665 : le premier titre affiché du profil (comme get_profil_explorateur, mig 530).
             (SELECT public._nom_titre(t, u.title_gender)
              FROM unnest(u.displayed_title_ids_v3) WITH ORDINALITY AS x(tid, ord)
              JOIN public.titles t ON t.id = x.tid AND t.type = 'general'
              ORDER BY x.ord LIMIT 1) AS titre,
             -- 666 : le niveau, comme les grands explorateurs (mig 532).
             public._level_from_xp(COALESCE(u.xp_total, 0)) AS niveau,
             -- 667 : son mot au camp, s'il a moins de 24 h (le mot de 616, comme le_camp, mig 648).
             m.texte AS mot_texte, m.voix AS mot_voix, m.created_at AS mot_le
      FROM users u LEFT JOIN au_feu f ON f.user_id = u.id
      LEFT JOIN mots_au_camp m ON m.auteur = u.id AND m.created_at > now() - interval '24 hours'
      WHERE GREATEST(u.last_login_at, f.vu_a) > now() - interval '48 hours' AND u.supprime_le IS NULL
    ),
    nouvelles AS (
      SELECT * FROM _nouvelles_du_camp()
    )
    SELECT json_build_object(
      'presents', (SELECT COALESCE(json_agg(json_build_object(
                     'id', p.id, 'nom', p.nom, 'avatar', p.avatar, 'en_ligne', p.en_ligne,
                     'titre', p.titre, 'niveau', p.niveau,
                     -- 667 : le mot, qui a réagi (comme les nouvelles, mig 662), les émotions et la mienne.
                     'mot', CASE WHEN p.mot_le IS NOT NULL THEN json_build_object(
                       'texte', p.mot_texte, 'voix', p.mot_voix, 'quand', p.mot_le,
                       'reactions', (SELECT COALESCE(json_agg(json_build_object(
                                       'id', r.id, 'nom', user_public_name(r.id, r.display_name, r.first_name),
                                       'avatar', r.avatar_url, 'emotion', rm.emotion)
                                       ORDER BY rm.quand), '[]')
                                     FROM reactions_mots rm JOIN users r ON r.id = rm.qui AND r.supprime_le IS NULL
                                     WHERE rm.auteur = p.id AND rm.mot_le = p.mot_le),
                       'emotions', _compte_emotions(ARRAY(
                                     SELECT rm.emotion FROM reactions_mots rm
                                     JOIN users r ON r.id = rm.qui AND r.supprime_le IS NULL
                                     WHERE rm.auteur = p.id AND rm.mot_le = p.mot_le)),
                       'mienne', (SELECT rm.emotion FROM reactions_mots rm
                                  WHERE rm.auteur = p.id AND rm.mot_le = p.mot_le AND rm.qui = v_moi)) END,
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
                        FROM _reactions_du_fait(n.fait) c JOIN users r ON r.id = c.user_id AND r.supprime_le IS NULL),
          'emotions', _compte_emotions(ARRAY(SELECT c.emotion FROM _reactions_du_fait(n.fait) c)),
          'mienne', (SELECT c.emotion FROM _reactions_du_fait(n.fait) c WHERE c.user_id = v_moi))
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

CREATE OR REPLACE FUNCTION public.reagir_a_l_annonce(p_annonce uuid, p_emotion text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_evenement text := 'annonce:' || p_annonce;
  v_auteur varchar;
BEGIN
  IF v_moi IS NULL THEN
    RAISE EXCEPTION 'Connexion requise' USING ERRCODE = '42501';
  END IF;
  -- Ce que la tente montre : publié dans l'appli, signé.
  SELECT a.created_by INTO v_auteur FROM announcements a
  WHERE a.id = p_annonce AND a.status = 'published' AND a.channels->>'app' = 'published';
  IF v_auteur IS NULL THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  IF p_emotion IS NULL THEN
    DELETE FROM saluts WHERE evenement = v_evenement AND user_id = v_moi;
    RETURN;
  END IF;
  IF _emoji_de(p_emotion) IS NULL THEN
    RAISE EXCEPTION 'Émotion inconnue' USING ERRCODE = '22023';
  END IF;
  INSERT INTO saluts (evenement, user_id, destinataire, emotion)
  VALUES (v_evenement, v_moi, v_auteur, p_emotion)
  ON CONFLICT (evenement, user_id) DO UPDATE SET emotion = EXCLUDED.emotion;
  PERFORM _prevenir_d_une_reaction(v_auteur, v_evenement); -- 675
END;
$function$;

CREATE OR REPLACE FUNCTION public.reagir_au_voeu(p_voeu uuid, p_emotion text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_evenement text := 'voeu:' || p_voeu;
  v_auteur text;
BEGIN
  IF v_moi IS NULL THEN
    RAISE EXCEPTION 'Connexion requise' USING ERRCODE = '42501';
  END IF;
  SELECT v.auteur INTO v_auteur FROM voeux v
  WHERE v.id = p_voeu AND v.annee = extract(year FROM _aujourdhui());
  IF v_auteur IS NULL THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  IF p_emotion IS NULL THEN
    DELETE FROM saluts WHERE evenement = v_evenement AND user_id = v_moi;
    RETURN;
  END IF;
  IF _emoji_de(p_emotion) IS NULL THEN
    RAISE EXCEPTION 'Émotion inconnue' USING ERRCODE = '22023';
  END IF;
  INSERT INTO saluts (evenement, user_id, destinataire, emotion)
  VALUES (v_evenement, v_moi, v_auteur, p_emotion)
  ON CONFLICT (evenement, user_id) DO UPDATE SET emotion = EXCLUDED.emotion;
  PERFORM _prevenir_d_une_reaction(v_auteur, v_evenement); -- 675
END;
$function$;

CREATE OR REPLACE FUNCTION public.reagir_au_mot(p_auteur text, p_emotion text DEFAULT NULL::text, p_note text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_mot mots_au_camp := _mot_a_viser(p_auteur);
  v_note text := NULLIF(btrim(p_note), '');
BEGIN
  IF p_emotion IS NULL THEN
    DELETE FROM reactions_mots WHERE auteur = p_auteur AND qui = v_moi;
    RETURN;
  END IF;
  IF _emoji_de(p_emotion) IS NULL OR char_length(v_note) > 80 THEN
    RAISE EXCEPTION 'Réaction invalide' USING ERRCODE = '22023';
  END IF;
  INSERT INTO reactions_mots (auteur, qui, mot_le, emotion, note)
  VALUES (p_auteur, v_moi, v_mot.created_at, p_emotion, v_note)
  ON CONFLICT (auteur, qui) DO UPDATE
    SET mot_le = EXCLUDED.mot_le, emotion = EXCLUDED.emotion, note = EXCLUDED.note, quand = now();
  PERFORM _prevenir_d_une_reaction(p_auteur, 'mot:' || p_auteur); -- 675
END;
$function$;

REVOKE ALL ON FUNCTION public._reactions_du_fait(text), public._prevenir_d_une_reaction(text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.reagir_au_lieu(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reagir_au_lieu(text, text) TO authenticated;
