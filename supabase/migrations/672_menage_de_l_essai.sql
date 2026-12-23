-- WHY: le ménage de l'essai du Campement (Uriel, 23/12/2026). Depuis la 658, _essai_du_camp répond
--      « oui » à tout compte connecté : ses gardes ne gardent plus rien. On les retire des huit
--      fonctions qui l'appellent encore ; vie_du_camp, campement et le_camp ne renvoient plus
--      « bientot ». Les Porteurs restent gardés là où ils l'étaient (_au_camp, inchangé).
--      _au_canal_du_camp garde son nom (six fonctions des Messages et deux règles du direct
--      l'appellent) : elle répond « oui » à tout compte connecté, comme avant.
--      La fonction _essai_du_camp et la table testeurs_du_camp partent dans la migration suivante.
-- SCHEMA CHECKED (23/12) : les huit définitions live copiées entières (pg_get_functiondef),
--   seule la garde change ; aucune n'est ouverte à anon.

CREATE OR REPLACE FUNCTION public._mot_a_viser(p_auteur text)
 RETURNS mots_au_camp
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_mot mots_au_camp;
BEGIN
  -- 667 : tout compte, comme le camp (658), plus les seuls Porteurs.
  IF p_auteur = v_moi THEN
    RAISE EXCEPTION 'Son propre mot' USING ERRCODE = '22023';
  END IF;
  SELECT * INTO v_mot FROM mots_au_camp
   WHERE auteur = p_auteur AND created_at > now() - interval '24 hours';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Ce mot n''est plus au camp' USING ERRCODE = 'P0002';
  END IF;
  RETURN v_mot;
END;
$function$;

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
        -- 647 : un sondage seul n'a pas de titre ; sa question en tient lieu.
        'titre', COALESCE(r.titre, (SELECT s.question FROM sondages s WHERE s.recit = r.id)),
        'seul', r.titre IS NULL,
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
            'officiel', s.officiel, -- 646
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
             _compte_emotions(ARRAY(SELECT c.emotion FROM chopes_faits c WHERE c.fait = h.fait)) AS emotions,
             (SELECT c.emotion FROM chopes_faits c WHERE c.fait = h.fait AND c.user_id = v_moi) AS mienne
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

CREATE OR REPLACE FUNCTION public.pantheon()
 RETURNS json
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  RETURN (
    WITH motifs AS (
      SELECT id, name, illustration_url FROM title_fragments WHERE visible
    ),
    porteurs AS (
      SELECT f.user_id, count(DISTINCT f.fragment_id) AS n, min(f.unlocked_at) AS depuis,
             array_agg(DISTINCT f.fragment_id ORDER BY f.fragment_id) AS siens
      FROM user_fragments f
      JOIN motifs m ON m.id = f.fragment_id
      JOIN users u ON u.id = f.user_id AND u.supprime_le IS NULL
      GROUP BY f.user_id
    ),
    classes AS (
      SELECT p.*, rank() OVER (ORDER BY n DESC) AS rang,
             row_number() OVER (ORDER BY n DESC, depuis) AS ordre
      FROM porteurs p
    ),
    anciens AS (
      SELECT p.*, rank() OVER (ORDER BY (depuis AT TIME ZONE 'Europe/Paris')::date) AS rang,
             row_number() OVER (ORDER BY depuis, user_id) AS ordre
      FROM porteurs p
    )
    SELECT json_build_object(
      'porteurs', (SELECT count(*) FROM porteurs),
      'motifs', (SELECT COALESCE(json_agg(json_build_object(
                   'id', m.id, 'nom', m.name, 'image', m.illustration_url) ORDER BY m.id), '[]')
                 FROM motifs m),
      'collections', (SELECT COALESCE(json_agg(json_build_object(
                        'id', u.id, 'nom', user_public_name(u.id, u.display_name, u.first_name),
                        'avatar', u.avatar_url, 'moi', u.id = v_moi,
                        'rang', c.rang, 'nombre', c.n, 'motifs', c.siens, 'depuis', c.depuis)
                        ORDER BY c.ordre), '[]')
                      FROM classes c JOIN users u ON u.id = c.user_id
                      WHERE c.ordre <= 7 OR c.user_id = v_moi),
      'anciens', (SELECT COALESCE(json_agg(json_build_object(
                    'id', u.id, 'nom', user_public_name(u.id, u.display_name, u.first_name),
                    'avatar', u.avatar_url, 'moi', u.id = v_moi,
                    'rang', a.rang, 'nombre', a.n, 'motifs', a.siens, 'depuis', a.depuis)
                    ORDER BY a.ordre), '[]')
                  FROM anciens a JOIN users u ON u.id = a.user_id
                  WHERE a.ordre <= 7 OR a.user_id = v_moi)
    )
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.poser_mot(p_texte text DEFAULT NULL::text, p_voix text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_seau text := 'https://ukpapqssgsxirsgmcvof.supabase.co/storage/v1/object/public/place-images/';
BEGIN
  -- 667 : tout compte, comme le camp (658), plus les seuls Porteurs.
  IF p_voix IS NOT NULL AND (
       left(p_voix, length(v_seau || v_moi || '/recits/')) <> v_seau || v_moi || '/recits/'
    OR substr(p_voix, length(v_seau || v_moi || '/recits/') + 1) !~ '^[A-Za-z0-9-]+\.(webm|m4a)$'
    OR NOT EXISTS (SELECT 1 FROM storage.objects o
                   WHERE o.bucket_id = 'place-images' AND o.name = substr(p_voix, length(v_seau) + 1)))
  THEN
    RAISE EXCEPTION 'fichier' USING ERRCODE = '22023';
  END IF;
  INSERT INTO mots_au_camp (auteur, texte, voix, created_at)
  VALUES (v_moi, NULLIF(btrim(p_texte), ''), p_voix, now())
  ON CONFLICT (auteur) DO UPDATE
    SET texte = EXCLUDED.texte, voix = EXCLUDED.voix, created_at = now();
END;
$function$;

CREATE OR REPLACE FUNCTION public.reagir_au_fait(p_fait text, p_emotion text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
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

CREATE OR REPLACE FUNCTION public._au_canal_du_camp(p_user text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT p_user IS NOT NULL;
$function$;
