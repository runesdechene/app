-- WHY: tranche 3 du Campement, suite (maquette du 14/12, page d'ajout) :
--      1. La vidéo, quatrième support d'un récit (une minute au plus, vérifiée dans l'appli) :
--         même dossier que la voix (`<moi>/recits/`), extension mp4, webm ou mov.
--      2. « Sur la Carte » : un récit se relie à un lieu ou à une zone (spec §4, Uriel 14/12).
--         Un lieu : il ne se dévoile qu'à qui a découvert ce lieu (ou à l'auteur). Une zone : le
--         coin d'un lieu choisi (centre arrondi au 1/20 de degré, ~5 km, et sa région), et le récit paraît sur la
--         Carte. `recits_sur_la_carte` sert ce calque : réservé à l'équipe tant que le Campement
--         est fermé (comme `campement`, mig 615) ; à l'ouverture, ouvrir à tous les comptes.
--      3. Revue de sécurité de la 618 : deux réponses lancées en même temps à l'énigme d'un récit
--         passaient toutes deux le « déjà répondu » (XP gagnée deux fois, la bonne réponse
--         essayée en double). Un verrou de transaction par personne et par énigme les range.
-- SCHEMA CHECKED (live, 16/12) : recits(id uuid, auteur varchar, titre, texte, photos, voix,
--      emotion, evocation, masque, created_at) ; places(id varchar, title, latitude real,
--      longitude real, departement text, pays text, masked, private) ; places_discovered(user_id
--      varchar, place_id varchar) ; partager_recit, campement, repondre_enigme_du_recit (live =
--      618, copiées entières, seul le delta change). partager_recit change de signature :
--      l'ancienne est retirée (appelée seulement depuis features/campement, non déployé).
--      Seau `place-images` : sans liste de types ni plafond (storage.buckets, vérifié).

ALTER TABLE public.recits
  ADD COLUMN video text,
  ADD COLUMN lieu varchar REFERENCES public.places(id) ON DELETE SET NULL,
  ADD COLUMN zone_lat double precision,
  ADD COLUMN zone_lng double precision,
  ADD COLUMN zone_nom text,
  ADD CONSTRAINT recits_un_seul_ancrage CHECK (lieu IS NULL OR zone_nom IS NULL),
  ADD CONSTRAINT recits_zone_entiere CHECK ((zone_nom IS NULL) = (zone_lat IS NULL) AND (zone_lat IS NULL) = (zone_lng IS NULL));

DROP FUNCTION public.partager_recit(text, text, text[], text, text, text, text, text[], text, text[], int);

CREATE FUNCTION public.partager_recit(
  p_titre text, p_texte text DEFAULT NULL, p_photos text[] DEFAULT '{}', p_voix text DEFAULT NULL,
  p_emotion text DEFAULT NULL, p_evocation text DEFAULT NULL,
  p_question text DEFAULT NULL, p_choix text[] DEFAULT '{}',
  p_enigme text DEFAULT NULL, p_reponses text[] DEFAULT '{}', p_bonne int DEFAULT NULL,
  p_video text DEFAULT NULL, p_lieu text DEFAULT NULL, p_zone boolean DEFAULT false)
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
  VALUES (v_moi, btrim(p_titre), NULLIF(btrim(p_texte), ''), COALESCE(p_photos, '{}'), p_voix, p_emotion,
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
    INSERT INTO sondages (recit, question, choix)
    VALUES (v_id, btrim(p_question), ARRAY(SELECT btrim(c) FROM unnest(p_choix) c));
  END IF;
  -- Une énigme par-dessus : une ligne du jeu, sans culture, rattachée au récit.
  IF NULLIF(btrim(p_enigme), '') IS NOT NULL THEN
    INSERT INTO enigmas (type, difficulty, lore_text, question, format, choices, answer, explanation, recit)
    VALUES ('recit', 'easy', '', btrim(p_enigme), 'qcm', to_jsonb(v_reponses), v_reponses[p_bonne], '', v_id);
  END IF;
  RETURN v_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.campement(p_archive boolean DEFAULT false, p_avant timestamptz DEFAULT NULL)
 RETURNS json
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  -- En attendant l'ouverture : l'équipe seule entre ; les autres lisent « bientôt ».
  IF NOT _is_admin() THEN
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
        'chopes', (SELECT COALESCE(sum(c.nombre), 0) FROM chopes c WHERE c.recit = r.id),
        'leve', EXISTS (SELECT 1 FROM chopes c WHERE c.recit = r.id AND c.user_id = v_moi),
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

CREATE OR REPLACE FUNCTION public.repondre_enigme_du_recit(p_recit uuid, p_reponse text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  e enigmas;
  v_auteur text;
  v_juste boolean;
  v_xp_avant int;
BEGIN
  IF NOT _au_camp(v_moi) THEN
    RAISE EXCEPTION 'porteur' USING ERRCODE = '42501';
  END IF;
  SELECT en.* INTO e FROM enigmas en WHERE en.recit = p_recit AND en.active;
  SELECT r.auteur INTO v_auteur FROM recits r WHERE r.id = p_recit AND NOT r.masque;
  IF e.id IS NULL OR v_auteur IS NULL THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  -- Deux réponses lancées ensemble attendent l'une l'autre : la seconde voit la première.
  PERFORM pg_advisory_xact_lock(hashtext('enigme:' || e.id || ':' || v_moi));
  IF v_auteur = v_moi OR EXISTS (SELECT 1 FROM enigma_responses WHERE enigma_id = e.id AND user_id = v_moi) THEN
    RAISE EXCEPTION 'deja' USING ERRCODE = '22023';
  END IF;
  v_juste := _enigma_normalize(p_reponse) = _enigma_normalize(e.answer);
  SELECT COALESCE(xp_total, 0) INTO v_xp_avant FROM users WHERE id = v_moi;
  -- Le déclencheur du jeu donne l'XP de qui trouve.
  INSERT INTO enigma_responses (enigma_id, user_id, answer_given, correct, influence_gained, erudition_gained)
  VALUES (e.id, v_moi, left(p_reponse, 500), v_juste, 0, 0);
  IF v_juste THEN
    UPDATE users SET xp_total = COALESCE(xp_total, 0) + 1 WHERE id = v_auteur;
  END IF;
  RETURN json_build_object(
    'juste', v_juste,
    'reponse', e.answer,
    'xp', (SELECT COALESCE(xp_total, 0) FROM users WHERE id = v_moi) - v_xp_avant);
END;
$function$;

-- Le calque des récits sur la Carte : ceux de la semaine reliés à une zone.
CREATE FUNCTION public.recits_sur_la_carte()
 RETURNS json
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- En attendant l'ouverture du Campement : l'équipe seule les voit.
  IF NOT _is_admin() THEN
    RETURN '[]'::json;
  END IF;
  RETURN (SELECT COALESCE(json_agg(json_build_object(
      'id', r.id,
      'titre', r.titre,
      'zone', r.zone_nom,
      'lat', r.zone_lat,
      'lng', r.zone_lng,
      'auteur', json_build_object('nom', user_public_name(u.id, u.display_name, u.first_name),
                                  'avatar', u.avatar_url)
    ) ORDER BY r.created_at DESC), '[]'::json)
    FROM recits r JOIN users u ON u.id = r.auteur
    WHERE NOT r.masque AND r.zone_nom IS NOT NULL AND r.created_at > now() - interval '7 days');
END;
$function$;

REVOKE ALL ON FUNCTION public.partager_recit(text, text, text[], text, text, text, text, text[], text, text[], int, text, text, boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.recits_sur_la_carte() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.partager_recit(text, text, text[], text, text, text, text, text[], text, text[], int, text, text, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.recits_sur_la_carte() TO authenticated;
