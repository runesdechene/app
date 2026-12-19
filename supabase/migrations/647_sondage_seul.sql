-- WHY: un sondage n'a pas à être dans un récit (Uriel, 19/12/2026). Un sondage seul est une ligne de
-- `recits` sans titre : il garde tout ce qu'un récit a déjà (photo, 7 jours, votes, retrait), sans
-- compter parmi les récits de la semaine ni faire de son auteur un conteur.
-- Au passage : la règle « un récit a un contenu » datait d'avant la vidéo (619) et refusait un récit
-- vidéo. Corps repris des définitions live ; le delta est marqué 647.

ALTER TABLE public.recits ALTER COLUMN titre DROP NOT NULL;
ALTER TABLE public.recits DROP CONSTRAINT recits_check;
ALTER TABLE public.recits ADD CONSTRAINT recits_check CHECK (
  CASE WHEN titre IS NULL
       THEN texte IS NULL AND voix IS NULL AND video IS NULL
       ELSE btrim(COALESCE(texte, '')) <> '' OR cardinality(photos) > 0
            OR voix IS NOT NULL OR video IS NOT NULL END);

CREATE OR REPLACE FUNCTION public.partager_recit(p_titre text, p_texte text DEFAULT NULL::text, p_photos text[] DEFAULT '{}'::text[], p_voix text DEFAULT NULL::text, p_emotion text DEFAULT NULL::text, p_evocation text DEFAULT NULL::text, p_question text DEFAULT NULL::text, p_choix text[] DEFAULT '{}'::text[], p_enigme text DEFAULT NULL::text, p_reponses text[] DEFAULT '{}'::text[], p_bonne integer DEFAULT NULL::integer, p_video text DEFAULT NULL::text, p_lieu text DEFAULT NULL::text, p_zone boolean DEFAULT false, p_officiel boolean DEFAULT false)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_seau text := 'https://ukpapqssgsxirsgmcvof.supabase.co/storage/v1/object/public/place-images/';
  v_id uuid;
  v_reponses text[] := ARRAY(SELECT btrim(c) FROM unnest(COALESCE(p_reponses, '{}')) c);
  v_lieu places;
BEGIN
  IF NOT _au_camp(v_moi) THEN
    RAISE EXCEPTION 'porteur' USING ERRCODE = '42501';
  END IF;
  -- 646 : seule l'équipe signe un sondage « Runes de Chêne ».
  IF p_officiel AND NOT _is_admin() THEN
    RAISE EXCEPTION 'officiel' USING ERRCODE = '42501';
  END IF;
  -- Chaque fichier : dans mon dossier, un nom sans détour, et bien présent dans le stockage.
  IF EXISTS (SELECT 1 FROM unnest(COALESCE(p_photos, '{}')) u
             WHERE left(u, length(v_seau || 'places/' || v_moi || '/')) <> v_seau || 'places/' || v_moi || '/'
                OR substr(u, length(v_seau || 'places/' || v_moi || '/') + 1) !~ '^[A-Za-z0-9-]+\.webp$'
                OR NOT EXISTS (SELECT 1 FROM storage.objects o
                               WHERE o.bucket_id = 'place-images' AND o.name = substr(u, length(v_seau) + 1)))
     OR (p_voix IS NOT NULL AND (
           left(p_voix, length(v_seau || v_moi || '/recits/')) <> v_seau || v_moi || '/recits/'
        OR substr(p_voix, length(v_seau || v_moi || '/recits/') + 1) !~ '^[A-Za-z0-9-]+\.(webm|m4a)$'
        OR NOT EXISTS (SELECT 1 FROM storage.objects o
                       WHERE o.bucket_id = 'place-images' AND o.name = substr(p_voix, length(v_seau) + 1))))
     OR (p_video IS NOT NULL AND (
           left(p_video, length(v_seau || v_moi || '/recits/')) <> v_seau || v_moi || '/recits/'
        OR substr(p_video, length(v_seau || v_moi || '/recits/') + 1) !~ '^[A-Za-z0-9-]+\.(mp4|webm|mov)$'
        OR NOT EXISTS (SELECT 1 FROM storage.objects o
                       WHERE o.bucket_id = 'place-images' AND o.name = substr(p_video, length(v_seau) + 1))))
  THEN
    RAISE EXCEPTION 'fichier' USING ERRCODE = '22023';
  END IF;
  -- 647 : sans titre, c'est un sondage seul ; il lui faut sa question.
  IF NULLIF(btrim(p_titre), '') IS NULL AND NULLIF(btrim(p_question), '') IS NULL THEN
    RAISE EXCEPTION 'titre' USING ERRCODE = '22023';
  END IF;
  -- Par-dessus, un sondage ou une énigme : pas les deux.
  IF NULLIF(btrim(p_question), '') IS NOT NULL AND NULLIF(btrim(p_enigme), '') IS NOT NULL THEN
    RAISE EXCEPTION 'un sondage ou une énigme' USING ERRCODE = '22023';
  END IF;
  -- L'énigme : deux à quatre réponses distinctes, et la bonne parmi elles.
  IF NULLIF(btrim(p_enigme), '') IS NOT NULL AND (
       char_length(btrim(p_enigme)) > 200
    OR cardinality(v_reponses) NOT BETWEEN 2 AND 4
    OR EXISTS (SELECT 1 FROM unnest(v_reponses) c WHERE c = '' OR char_length(c) > 80)
    OR (SELECT count(DISTINCT _enigma_normalize(c)) FROM unnest(v_reponses) c) <> cardinality(v_reponses)
    OR p_bonne IS NULL OR p_bonne NOT BETWEEN 1 AND cardinality(v_reponses))
  THEN
    RAISE EXCEPTION 'enigme' USING ERRCODE = '22023';
  END IF;
  -- Sur la Carte : un lieu visible (ni masqué ni privé). En zone, on n'en garde que le coin :
  -- le centre arrondi (~5 km) et sa région ; le lieu lui-même ne part pas.
  IF p_zone AND p_lieu IS NULL THEN
    RAISE EXCEPTION 'lieu' USING ERRCODE = '22023';
  END IF;
  IF p_lieu IS NOT NULL THEN
    SELECT * INTO v_lieu FROM places p
    WHERE p.id = p_lieu AND p.masked IS NOT TRUE AND p.private IS NOT TRUE;
    IF v_lieu.id IS NULL THEN
      RAISE EXCEPTION 'lieu' USING ERRCODE = '22023';
    END IF;
  END IF;
  INSERT INTO recits (auteur, titre, texte, photos, voix, emotion, evocation, video,
                      lieu, zone_lat, zone_lng, zone_nom)
  VALUES (v_moi, NULLIF(btrim(p_titre), ''), NULLIF(btrim(p_texte), ''), COALESCE(p_photos, '{}'), p_voix, p_emotion,
          NULLIF(btrim(p_evocation), ''), p_video,
          CASE WHEN NOT p_zone THEN v_lieu.id END,
          CASE WHEN p_zone THEN round(v_lieu.latitude::numeric * 20) / 20 END,
          CASE WHEN p_zone THEN round(v_lieu.longitude::numeric * 20) / 20 END,
          CASE WHEN p_zone THEN COALESCE(NULLIF(btrim(v_lieu.departement), ''), NULLIF(btrim(v_lieu.pays), ''), '') END)
  RETURNING id INTO v_id;
  -- Un sondage par-dessus, s'il en pose un : une question, deux à quatre choix.
  IF NULLIF(btrim(p_question), '') IS NOT NULL THEN
    IF EXISTS (SELECT 1 FROM unnest(p_choix) c WHERE char_length(c) > 80) THEN
      RAISE EXCEPTION 'choix' USING ERRCODE = '22023';
    END IF;
    INSERT INTO sondages (recit, question, choix, officiel)
    VALUES (v_id, btrim(p_question), ARRAY(SELECT btrim(c) FROM unnest(p_choix) c), COALESCE(p_officiel, false));
  END IF;
  -- Une énigme par-dessus : une ligne du jeu, sans culture, rattachée au récit.
  IF NULLIF(btrim(p_enigme), '') IS NOT NULL THEN
    INSERT INTO enigmas (type, difficulty, lore_text, question, format, choices, answer, explanation, recit)
    VALUES ('recit', 'easy', '', btrim(p_enigme), 'qcm', to_jsonb(v_reponses), v_reponses[p_bonne], '', v_id);
  END IF;
  RETURN v_id;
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
      SELECT DISTINCT ON (r.auteur) r.auteur, r.id, r.titre, r.created_at
      FROM recits r
      -- 647 : un sondage seul n'est pas un récit, il ne fait pas un conteur.
      WHERE NOT r.masque AND r.titre IS NOT NULL AND r.created_at > now() - interval '7 days'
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
