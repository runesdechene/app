-- WHY: Uriel (17/12) : « une émotion partout, l'applaudissement par défaut » (maquette « Une émotion
-- partout », 17/12). Un récit, un haut fait, un mot du coin du feu et un message du Registre se
-- touchent de la même façon : un toucher applaudit, un appui long choisit parmi les huit émotions.
-- Une seule par personne et par objet : les chopes « à volonté » des récits et des hauts faits
-- reviennent à une. Les réactions gardent leurs tables (chopes, chopes_faits, reactions_mots,
-- saluts 'message:<id>') ; chacune prend la même colonne `emotion`, et chaque lecture rend la même
-- forme : `emotions` ({ clé: nombre }) et `mienne` (la clé, ou null).
--   1. _emoji_de connaît 'applaudir' : la liste des émotions reste en un seul endroit.
--   2. emotion sur chopes, chopes_faits, saluts (« applaudir » pour l'existant) ; reactions_mots
--      accepte 'applaudir'. Les chopes à volonté ramenées à une (nombre = 1, comme coeurs_mot).
--   3. reagir_au_recit, reagir_au_fait, reagir_au_message (une émotion, ou null pour la retirer)
--      remplacent lever_chope, lever_chope_fait et aimer_message, que seule l'appli appelait.
--   4. campement(), le_camp(), registre() rendent emotions et mienne.
--
-- SCHEMA CHECKED (2026-12-17, live) : chopes(recit uuid, user_id, nombre, created_at) PK (recit,
-- user_id) ; chopes_faits(fait, user_id, nombre) PK (fait, user_id) ; saluts(evenement, user_id,
-- destinataire, created_at, nombre) ; reactions_mots(auteur, qui, mot_le, emotion, note, quand),
-- CHECK reactions_mots_emotion_check. Appelants de lever_chope, lever_chope_fait, aimer_message :
-- aucune fonction (pg_proc), l'appli seule. campement(), le_camp(), registre() : définitions live
-- copiées entières le 17/12.

-- 1. La liste des réactions : l'applaudissement, puis les huit émotions d'un récit (mig 613).
CREATE OR REPLACE FUNCTION public._emoji_de(p_emotion text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
  SELECT CASE p_emotion
    WHEN 'applaudir' THEN '👏'
    WHEN 'emerveille' THEN '🤩' WHEN 'intrigue' THEN '🤔' WHEN 'emu' THEN '🥹' WHEN 'fier' THEN '😌'
    WHEN 'songeur' THEN '💭' WHEN 'amuse' THEN '😄' WHEN 'en_colere' THEN '😠' WHEN 'degoute' THEN '🤢'
  END;
$function$;

-- Combien de chaque émotion : { "applaudir": 3, "emu": 1 }.
CREATE FUNCTION public._compte_emotions(p_emotions text[])
 RETURNS json
 LANGUAGE sql
 IMMUTABLE
AS $function$
  SELECT COALESCE(json_object_agg(e, n), '{}'::json)
  FROM (SELECT e, count(*) AS n FROM unnest(p_emotions) e GROUP BY e) x;
$function$;

-- 2. Une émotion par réaction, une réaction par personne.
UPDATE public.chopes SET nombre = 1 WHERE nombre <> 1;
UPDATE public.chopes_faits SET nombre = 1 WHERE nombre <> 1;
UPDATE public.saluts SET nombre = 1 WHERE evenement LIKE 'message:%' AND nombre <> 1;

ALTER TABLE public.chopes
  ADD COLUMN emotion text NOT NULL DEFAULT 'applaudir' CHECK (public._emoji_de(emotion) IS NOT NULL),
  ADD CONSTRAINT chopes_une_seule CHECK (nombre = 1);
ALTER TABLE public.chopes_faits
  ADD COLUMN emotion text NOT NULL DEFAULT 'applaudir' CHECK (public._emoji_de(emotion) IS NOT NULL),
  ADD CONSTRAINT chopes_faits_une_seule CHECK (nombre = 1);
-- Les saluts de « Sur les chemins » restent à volonté : leur émotion ne sert qu'aux messages.
ALTER TABLE public.saluts
  ADD COLUMN emotion text NOT NULL DEFAULT 'applaudir' CHECK (public._emoji_de(emotion) IS NOT NULL);
ALTER TABLE public.reactions_mots
  DROP CONSTRAINT reactions_mots_emotion_check,
  ADD CONSTRAINT reactions_mots_emotion_check CHECK (public._emoji_de(emotion) IS NOT NULL);

-- 3. Réagir : une émotion, ou null pour retirer la sienne. Prévenir l'auteur la première fois.
DROP FUNCTION public.lever_chope(uuid);
DROP FUNCTION public.lever_chope_fait(text);
DROP FUNCTION public.aimer_message(bigint, boolean);

CREATE FUNCTION public.reagir_au_recit(p_recit uuid, p_emotion text DEFAULT NULL)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_auteur varchar;
  v_nom text;
BEGIN
  IF NOT _au_camp(v_moi) THEN
    RAISE EXCEPTION 'porteur' USING ERRCODE = '42501';
  END IF;
  SELECT auteur INTO v_auteur FROM recits WHERE id = p_recit AND NOT masque;
  IF v_auteur IS NULL THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  IF v_auteur = v_moi THEN
    RAISE EXCEPTION 'On ne réagit pas à son propre récit' USING ERRCODE = '22023';
  END IF;
  IF p_emotion IS NULL THEN
    DELETE FROM chopes WHERE recit = p_recit AND user_id = v_moi;
    RETURN;
  END IF;
  IF _emoji_de(p_emotion) IS NULL THEN
    RAISE EXCEPTION 'Émotion inconnue' USING ERRCODE = '22023';
  END IF;

  INSERT INTO chopes (recit, user_id, emotion) VALUES (p_recit, v_moi, p_emotion)
  ON CONFLICT (recit, user_id) DO UPDATE SET emotion = EXCLUDED.emotion;

  IF NOT EXISTS (SELECT 1 FROM notifications n
                 WHERE n.recipient_id = v_auteur AND n.type = 'salut'
                   AND n.data->>'evenement' = 'recit:' || p_recit AND n.data->>'actorId' = v_moi) THEN
    BEGIN
      SELECT user_public_name(u.id, u.display_name, u.first_name) INTO v_nom FROM users u WHERE u.id = v_moi;
      PERFORM notify(v_auteur, 'salut', jsonb_build_object(
        'actorId', v_moi, 'actorName', v_nom, 'evenement', 'recit:' || p_recit));
    EXCEPTION WHEN others THEN
      RAISE WARNING 'reagir_au_recit : notification en échec (%)', SQLERRM;
    END;
  END IF;
END;
$function$;

CREATE FUNCTION public.reagir_au_fait(p_fait text, p_emotion text DEFAULT NULL)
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
  IF NOT EXISTS (SELECT 1 FROM _hauts_faits() h WHERE h.fait = p_fait) THEN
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

-- Reprend aimer_message (définition live, 502) : son propre message se touche aussi (412).
CREATE FUNCTION public.reagir_au_message(p_message bigint, p_emotion text DEFAULT NULL)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_evenement text := 'message:' || p_message;
  v_auteur varchar;
  v_nom text;
BEGIN
  IF v_moi IS NULL THEN
    RAISE EXCEPTION 'Connexion requise' USING ERRCODE = '42501';
  END IF;
  -- 424 : les canaux des Compagnies dont je suis membre aussi. 502 : un message retiré ne se touche plus.
  SELECT c.user_id INTO v_auteur FROM chat_messages c
  WHERE c.id = p_message AND c.retire_le IS NULL
    AND (c.channel IN ('general', 'bugs')
         OR (c.channel = 'campement' AND public._au_canal_du_camp(v_moi))
         OR public._role_compagnie(c.channel, v_moi) IS NOT NULL);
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

  INSERT INTO saluts (evenement, user_id, destinataire, emotion) VALUES (v_evenement, v_moi, v_auteur, p_emotion)
  ON CONFLICT (evenement, user_id) DO UPDATE SET emotion = EXCLUDED.emotion;

  IF v_auteur <> v_moi AND NOT EXISTS (SELECT 1 FROM notifications n
                 WHERE n.recipient_id = v_auteur AND n.type = 'salut'
                   AND n.data->>'evenement' = v_evenement AND n.data->>'actorId' = v_moi) THEN
    BEGIN
      SELECT user_public_name(u.id, u.display_name, u.first_name) INTO v_nom FROM users u WHERE u.id = v_moi;
      PERFORM notify(v_auteur, 'salut', jsonb_build_object(
        'actorId', v_moi, 'actorName', v_nom, 'evenement', v_evenement));
    EXCEPTION WHEN others THEN
      RAISE WARNING 'reagir_au_message : notification en échec (%)', SQLERRM;
    END;
  END IF;
END;
$function$;

REVOKE ALL ON FUNCTION public._compte_emotions(text[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.reagir_au_recit(uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.reagir_au_fait(text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.reagir_au_message(bigint, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reagir_au_recit(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reagir_au_fait(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reagir_au_message(bigint, text) TO authenticated;

-- 4. Les lectures : emotions et mienne, la même forme partout.

CREATE OR REPLACE FUNCTION public.campement(p_archive boolean DEFAULT false, p_avant timestamp with time zone DEFAULT NULL::timestamp with time zone)
 RETURNS json
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  -- En attendant l'ouverture : l'équipe seule entre ; les autres lisent « bientôt ».
  -- 621 : l'essai, c'est l'équipe et ses testeurs.
  IF NOT _essai_du_camp((auth.uid())::text) THEN
    RETURN json_build_object('bientot', true);
  END IF;

  IF NOT _au_camp(v_moi) THEN
    RETURN json_build_object(
      'porteur', false,
      'porteurs', (SELECT count(DISTINCT f.user_id) FROM user_fragments f
                   JOIN title_fragments tf ON tf.id = f.fragment_id AND tf.visible),
      'avatars', (SELECT COALESCE(json_agg(a), '[]') FROM (
        SELECT u.avatar_url AS a FROM users u
        WHERE u.avatar_url IS NOT NULL AND _est_porteur(u.id)
        ORDER BY u.last_login_at DESC NULLS LAST LIMIT 5) x));
  END IF;

  RETURN json_build_object('porteur', true, 'recits', (
    SELECT COALESCE(json_agg(json_build_object(
        'id', r.id,
        'quand', r.created_at,
        'auteur', json_build_object('id', u.id,
                    'nom', user_public_name(u.id, u.display_name, u.first_name), 'avatar', u.avatar_url,
                    'equipe', u.role = 'admin'),
        'titre', r.titre,
        'texte', r.texte,
        'photos', r.photos,
        'voix', r.voix,
        'emotion', r.emotion,
        'evocation', r.evocation,
        'video', r.video,
        -- Le lieu ne se dévoile qu'à qui l'a découvert (ou à l'auteur) ; la zone, à tous.
        'lieu', (SELECT json_build_object('id', p.id, 'nom', p.title) FROM places p
                 WHERE p.id = r.lieu AND (r.auteur = v_moi OR EXISTS (
                   SELECT 1 FROM places_discovered d WHERE d.place_id = p.id AND d.user_id = v_moi))),
        'zone', CASE WHEN r.zone_nom IS NOT NULL
                     THEN json_build_object('nom', r.zone_nom, 'lat', r.zone_lat, 'lng', r.zone_lng) END,
        -- 630 : une émotion par personne ; combien de chacune, et la mienne.
        'emotions', _compte_emotions(ARRAY(SELECT c.emotion FROM chopes c WHERE c.recit = r.id)),
        'mienne', (SELECT c.emotion FROM chopes c WHERE c.recit = r.id AND c.user_id = v_moi),
        'moi', r.auteur = v_moi,
        -- Les voix ne se découvrent qu'après avoir voté (ou à l'auteur).
        'sondage', (SELECT json_build_object(
            'question', s.question,
            'choix', s.choix,
            'mon_vote', (SELECT v.choix FROM votes v WHERE v.recit = r.id AND v.user_id = v_moi),
            'votants', (SELECT count(*) FROM votes v WHERE v.recit = r.id),
            'voix', CASE WHEN r.auteur = v_moi
                           OR EXISTS (SELECT 1 FROM votes v WHERE v.recit = r.id AND v.user_id = v_moi)
                         THEN (SELECT json_agg((SELECT count(*) FROM votes v
                                                WHERE v.recit = r.id AND v.choix = k.i) ORDER BY k.i)
                               FROM generate_series(1, cardinality(s.choix)) k(i)) END)
          FROM sondages s WHERE s.recit = r.id),
        -- La bonne réponse n'arrive qu'à qui a répondu (ou à l'auteur) ; l'équipe la retire du Hub.
        'enigme', (SELECT json_build_object(
            'question', e.question,
            'choix', e.choices,
            'ma_reponse', mr.answer_given,
            'reponse', CASE WHEN r.auteur = v_moi OR mr.answer_given IS NOT NULL THEN e.answer END,
            'trouvee', (SELECT count(*) FROM enigma_responses x WHERE x.enigma_id = e.id AND x.correct))
          FROM enigmas e
          LEFT JOIN LATERAL (SELECT er.answer_given FROM enigma_responses er
                             WHERE er.enigma_id = e.id AND er.user_id = v_moi
                             ORDER BY er.id LIMIT 1) mr ON true
          WHERE e.recit = r.id AND e.active)
      ) ORDER BY r.created_at DESC), '[]')
    FROM (
      SELECT * FROM recits
      WHERE NOT masque
        AND CASE WHEN p_archive
                 THEN created_at <= now() - interval '7 days' AND created_at < COALESCE(p_avant, 'infinity')
                 ELSE created_at > now() - interval '7 days' END
      ORDER BY created_at DESC
      LIMIT CASE WHEN p_archive THEN 30 ELSE 100 END
    ) r JOIN users u ON u.id = r.auteur));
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
    faits AS (
      SELECT h.*, user_public_name(u.id, u.display_name, u.first_name) AS nom, u.avatar_url AS avatar,
             _compte_emotions(ARRAY(SELECT c.emotion FROM chopes_faits c WHERE c.fait = h.fait)) AS emotions,
             (SELECT c.emotion FROM chopes_faits c WHERE c.fait = h.fait AND c.user_id = v_moi) AS mienne
      FROM _hauts_faits() h JOIN users u ON u.id = h.qui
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
        'nouveaux', (SELECT count(*) FROM _hauts_faits() h WHERE h.genre = 'fragment')),
      'hauts_faits', (SELECT COALESCE(json_agg(json_build_object(
          'fait', f.fait, 'qui', f.qui, 'nom', f.nom, 'avatar', f.avatar, 'genre', f.genre,
          'sujet', f.sujet, 'palier', f.palier, 'quand', f.quand, 'emotions', f.emotions, 'mienne', f.mienne)
          ORDER BY f.quand DESC), '[]') FROM faits f)
    )
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.registre(p_canaux text[] DEFAULT ARRAY['general'::text, 'bugs'::text], p_limite integer DEFAULT 80)
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT COALESCE(json_agg(json_build_object(
      'id', m.id,
      'canal', m.channel,
      -- 422 : le nom et la couleur d'un canal de Compagnie.
      'canalNom', (SELECT f.title FROM factions f WHERE f.id = m.channel),
      'canalCouleur', (SELECT f.color FROM factions f WHERE f.id = m.channel),
      'texte', m.content,
      'quand', m.created_at,
      -- 502 : modifié (dans ses 15 minutes), ou retiré (le texte est alors NULL).
      'modifie', m.modifie_le IS NOT NULL,
      'retire', m.retire_le IS NOT NULL,
      'auteur', json_build_object('id', u.id, 'nom', user_public_name(u.id, u.display_name, u.first_name), 'avatar', u.avatar_url),
      'moi', m.user_id = (auth.uid())::text,
      'mentions', COALESCE((
        SELECT json_agg(json_build_object('id', v.id, 'nom', user_public_name(v.id, v.display_name, v.first_name)))
        FROM chat_mentions cm JOIN users v ON v.id = cm.user_id
        WHERE cm.message_id = m.id), '[]'::json),
      'mentionneMoi', EXISTS (SELECT 1 FROM chat_mentions cm WHERE cm.message_id = m.id AND cm.user_id = (auth.uid())::text),
      -- 630 : qui a réagi au message et son émotion (une par personne, du premier au dernier) ;
      -- combien de chaque émotion, et la mienne.
      'reactions', COALESCE((
        SELECT json_agg(json_build_object('id', v.id, 'nom', user_public_name(v.id, v.display_name, v.first_name), 'avatar', v.avatar_url,
                                          'emotion', s.emotion)
                        ORDER BY s.created_at)
        FROM saluts s JOIN users v ON v.id = s.user_id
        WHERE s.evenement = 'message:' || m.id), '[]'::json),
      'emotions', _compte_emotions(ARRAY(SELECT s.emotion FROM saluts s WHERE s.evenement = 'message:' || m.id)),
      'mienne', (SELECT s.emotion FROM saluts s WHERE s.evenement = 'message:' || m.id AND s.user_id = (auth.uid())::text),
      -- 629 : le mot du coin du feu auquel il répond.
      'cite', m.cite)
    ORDER BY m.created_at, m.id), '[]'::json)
  FROM (
    SELECT * FROM chat_messages c
    WHERE c.channel = ANY (p_canaux)
      -- 422 : les canaux de mes Compagnies aussi.
      -- 620 : le canal du Campement, pour ceux du camp.
      AND (c.channel IN ('general', 'bugs')
           OR (c.channel = 'campement' AND public._au_canal_du_camp((auth.uid())::text))
           OR c.channel = ANY (COALESCE((SELECT array_agg(m.faction_id::text) FROM faction_members m JOIN factions f ON f.id = m.faction_id WHERE m.user_id = (auth.uid())::text AND NOT f.retired), '{}')))
    ORDER BY c.created_at DESC, c.id DESC
    LIMIT least(greatest(p_limite, 1), 200)
  ) m
  JOIN users u ON u.id = m.user_id
  WHERE auth.uid() IS NOT NULL;
$function$;
