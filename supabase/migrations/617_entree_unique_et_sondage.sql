-- WHY: deux choses (Uriel, 15/12).
--      1. Le Campement est la première communauté du moteur Fellowship : la règle d'entrée
--         (« posséder un Fragment », mig 616 `_au_camp`) ne se mêle plus au cœur des récits ; les
--         fonctions de la tranche 1 passent toutes par elle. Le jour du branchement, on ne change
--         qu'elle.
--      2. Tranche 3, le sondage d'un Porteur (spec §7) : une question et deux à quatre choix posés
--         par-dessus un récit ; une voix par Porteur (on peut en changer) ; le score se découvre
--         après avoir voté.
-- SCHEMA CHECKED (live, 15/12) : partager_recit (live = 614), lever_chope (live = 613),
--      campement (live = 615), copiées entières, seule la garde d'entrée change (+ le sondage) ;
--      recits(id uuid, auteur varchar, masque) ; _au_camp(text) (616).
--      partager_recit change de signature (deux paramètres en plus) : l'ancienne est retirée,
--      aucun appel en prod hors de la branche du Campement (grep apps/ : `partager_recit` seulement
--      dans features/campement/api/campement.ts, non déployé).

CREATE TABLE public.sondages (
  recit uuid PRIMARY KEY REFERENCES public.recits(id) ON DELETE CASCADE,
  question text NOT NULL CHECK (btrim(question) <> '' AND char_length(question) <= 120),
  choix text[] NOT NULL CHECK (cardinality(choix) BETWEEN 2 AND 4
                               AND array_position(choix, '') IS NULL)
);
ALTER TABLE public.sondages ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.votes (
  recit uuid NOT NULL REFERENCES public.sondages(recit) ON DELETE CASCADE,
  user_id varchar NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  choix smallint NOT NULL CHECK (choix >= 1),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (recit, user_id)
);
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;

DROP FUNCTION public.partager_recit(text, text, text[], text, text, text);

CREATE FUNCTION public.partager_recit(
  p_titre text, p_texte text DEFAULT NULL, p_photos text[] DEFAULT '{}', p_voix text DEFAULT NULL,
  p_emotion text DEFAULT NULL, p_evocation text DEFAULT NULL,
  p_question text DEFAULT NULL, p_choix text[] DEFAULT '{}')
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_seau text := 'https://ukpapqssgsxirsgmcvof.supabase.co/storage/v1/object/public/place-images/';
  v_id uuid;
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
  RETURN v_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.lever_chope(p_recit uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_auteur varchar;
  v_nombre int;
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
    RAISE EXCEPTION 'On ne trinque pas avec soi-même' USING ERRCODE = '22023';
  END IF;

  INSERT INTO chopes (recit, user_id) VALUES (p_recit, v_moi)
  ON CONFLICT (recit, user_id) DO UPDATE SET nombre = chopes.nombre + 1
  RETURNING nombre INTO v_nombre;

  IF v_nombre = 1 THEN
    BEGIN
      SELECT user_public_name(u.id, u.display_name, u.first_name) INTO v_nom FROM users u WHERE u.id = v_moi;
      PERFORM notify(v_auteur, 'salut', jsonb_build_object(
        'actorId', v_moi, 'actorName', v_nom, 'evenement', 'recit:' || p_recit));
    EXCEPTION WHEN others THEN
      RAISE WARNING 'lever_chope : notification en échec (%)', SQLERRM;
    END;
  END IF;

  RETURN json_build_object(
    'chopes', (SELECT COALESCE(sum(nombre), 0) FROM chopes WHERE recit = p_recit), 'leve', true);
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
                    'nom', user_public_name(u.id, u.display_name, u.first_name), 'avatar', u.avatar_url),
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
            'voix', CASE WHEN r.auteur = v_moi
                           OR EXISTS (SELECT 1 FROM votes v WHERE v.recit = r.id AND v.user_id = v_moi)
                         THEN (SELECT json_agg((SELECT count(*) FROM votes v
                                                WHERE v.recit = r.id AND v.choix = k.i) ORDER BY k.i)
                               FROM generate_series(1, cardinality(s.choix)) k(i)) END)
          FROM sondages s WHERE s.recit = r.id)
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
CREATE FUNCTION public.voter(p_recit uuid, p_choix int)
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
  WHERE s.recit = p_recit;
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

REVOKE ALL ON FUNCTION public.partager_recit(text, text, text[], text, text, text, text, text[]) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.voter(uuid, int) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.partager_recit(text, text, text[], text, text, text, text, text[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.voter(uuid, int) TO authenticated;
