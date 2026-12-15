-- WHY: tranche 3 du Campement, l'énigme d'un Porteur (spec §6, maquette du 14/12). On agrandit le
--      jeu d'énigmes existant (Uriel, 14/12) : l'énigme d'un récit est une ligne de `enigmas`
--      (type 'recit', QCM), ses réponses des lignes de `enigma_responses` (le déclencheur de l'XP
--      joue tel quel). Sans culture (theme NULL) ni type 'daily', elle n'entre jamais dans le jeu
--      de la marque (`_enigmes_du_jeu`, `get_daily_enigma`) ; le Hub la voit dans sa liste, et la
--      désactiver la retire du récit (le filtre léger du Hub).
--      Une réponse par personne, l'auteur ne répond pas ; qui trouve gagne l'XP du jeu (+1), et
--      l'auteur aussi, une fois par personne qui trouve. Pas de Couronnes : leur barème
--      (28/09) ne compte pas les énigmes, c'est à Uriel de le fixer.
--      Avec : un sondage se ferme quand son récit quitte le fil (7 jours) ; le camp lit combien
--      ont voté, et si l'auteur est de l'équipe (« Officiel », maquette du camp).
-- SCHEMA CHECKED (live, 16/12) : enigmas(id int, type CHECK daily|place|fragment, difficulty,
--      place_tag, lore_text NOT NULL, question, format CHECK qcm|free, choices jsonb (liste de
--      textes), answer = le texte du bon choix, explanation NOT NULL, active, theme NULL ok) ;
--      enigma_responses(enigma_id, user_id varchar, answer_given, correct, eveil_id NULL ok) ;
--      trg_xp_enigma_ins (+1 xp_total si juste) ; users.role ; partager_recit, campement, voter
--      (live = 617, une seule signature chacune), copiées entières, seul le delta change.
--      partager_recit change de signature : l'ancienne est retirée (appelée seulement depuis
--      features/campement, non déployé).

ALTER TABLE public.enigmas
  ADD COLUMN recit uuid UNIQUE REFERENCES public.recits(id) ON DELETE CASCADE;
ALTER TABLE public.enigmas DROP CONSTRAINT enigmas_type_check;
ALTER TABLE public.enigmas ADD CONSTRAINT enigmas_type_check
  CHECK (type = ANY (ARRAY['daily', 'place', 'fragment', 'recit']));
ALTER TABLE public.enigmas ADD CONSTRAINT enigmas_recit_check CHECK ((type = 'recit') = (recit IS NOT NULL));

DROP FUNCTION public.partager_recit(text, text, text[], text, text, text, text, text[]);

CREATE FUNCTION public.partager_recit(
  p_titre text, p_texte text DEFAULT NULL, p_photos text[] DEFAULT '{}', p_voix text DEFAULT NULL,
  p_emotion text DEFAULT NULL, p_evocation text DEFAULT NULL,
  p_question text DEFAULT NULL, p_choix text[] DEFAULT '{}',
  p_enigme text DEFAULT NULL, p_reponses text[] DEFAULT '{}', p_bonne int DEFAULT NULL)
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
  INSERT INTO recits (auteur, titre, texte, photos, voix, emotion, evocation)
  VALUES (v_moi, btrim(p_titre), NULLIF(btrim(p_texte), ''), COALESCE(p_photos, '{}'), p_voix, p_emotion,
          NULLIF(btrim(p_evocation), ''))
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

-- Voter : un choix (1 à n) ; un nouveau vote remplace le mien. Rend les voix, dévoilées.
-- 618 : le sondage se ferme quand son récit quitte le fil (7 jours).
CREATE OR REPLACE FUNCTION public.voter(p_recit uuid, p_choix int)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_nombre int;
BEGIN
  IF NOT _au_camp(v_moi) THEN
    RAISE EXCEPTION 'porteur' USING ERRCODE = '42501';
  END IF;
  SELECT cardinality(s.choix) INTO v_nombre
  FROM sondages s JOIN recits r ON r.id = s.recit AND NOT r.masque
  WHERE s.recit = p_recit AND r.created_at > now() - interval '7 days';
  IF v_nombre IS NULL THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  IF p_choix < 1 OR p_choix > v_nombre THEN
    RAISE EXCEPTION 'choix' USING ERRCODE = '22023';
  END IF;
  INSERT INTO votes (recit, user_id, choix) VALUES (p_recit, v_moi, p_choix)
  ON CONFLICT (recit, user_id) DO UPDATE SET choix = EXCLUDED.choix, created_at = now();
  RETURN json_build_object('voix', (
    SELECT json_agg((SELECT count(*) FROM votes v WHERE v.recit = p_recit AND v.choix = k.i) ORDER BY k.i)
    FROM generate_series(1, v_nombre) k(i)));
END;
$function$;

-- Répondre à l'énigme d'un récit : une fois, jamais la sienne. Rend le verdict et la bonne réponse.
CREATE FUNCTION public.repondre_enigme_du_recit(p_recit uuid, p_reponse text)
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

REVOKE ALL ON FUNCTION public.partager_recit(text, text, text[], text, text, text, text, text[], text, text[], int) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.repondre_enigme_du_recit(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.partager_recit(text, text, text[], text, text, text, text, text[], text, text[], int) TO authenticated;
GRANT EXECUTE ON FUNCTION public.repondre_enigme_du_recit(uuid, text) TO authenticated;
