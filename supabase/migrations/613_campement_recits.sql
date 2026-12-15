-- WHY: Le Campement, tranche 1 (spec 2026-10-22-campement-design.md §2, §4 ; plan du 14/12) :
--      un Porteur partage un récit (texte, photos, voix, émotion) ; il vit 7 jours dans le fil,
--      puis rejoint « Tous les récits ». La chope félicite l'auteur, sans liste de noms.
--      Tout passe par des fonctions : les tables n'ont aucune politique de lecture ou d'écriture.
-- SCHEMA CHECKED (live, 14/12) : users(id varchar, display_name, first_name, avatar_url,
--      last_login_at) ; user_fragments(user_id varchar, fragment_id) ; title_fragments.visible ; _est_porteur(text), _is_admin(), user_public_name,
--      notify(text,text,jsonb) ; bucket place-images, écriture sous places/<moi>/ ou <moi>/.
--      La chope a sa table plutôt que `saluts` : `saluer` et `_auteur_du_chemin` servent
--      « Sur les chemins », on n'y touche pas.

CREATE TABLE public.recits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auteur varchar NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  titre text NOT NULL CHECK (btrim(titre) <> '' AND char_length(titre) <= 90),
  texte text CHECK (char_length(texte) <= 2000),
  photos text[] NOT NULL DEFAULT '{}' CHECK (cardinality(photos) <= 4),
  voix text,
  emotion text CHECK (emotion IN
    ('emerveille', 'intrigue', 'emu', 'fier', 'songeur', 'amuse', 'en_colere', 'degoute')),
  evocation text CHECK (char_length(evocation) <= 280),
  masque boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (btrim(COALESCE(texte, '')) <> '' OR cardinality(photos) > 0 OR voix IS NOT NULL)
);
CREATE INDEX recits_recents ON public.recits (created_at DESC) WHERE NOT masque;
ALTER TABLE public.recits ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.chopes (
  recit uuid NOT NULL REFERENCES public.recits(id) ON DELETE CASCADE,
  user_id varchar NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  nombre int NOT NULL DEFAULT 1 CHECK (nombre > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (recit, user_id)
);
ALTER TABLE public.chopes ENABLE ROW LEVEL SECURITY;

-- Partager un récit. Les fichiers doivent être dans mon dossier du bucket : photos par
-- `envoyerPhotos` (places/<moi>/), voix sous <moi>/recits/.
CREATE FUNCTION public.partager_recit(
  p_titre text, p_texte text DEFAULT NULL, p_photos text[] DEFAULT '{}', p_voix text DEFAULT NULL,
  p_emotion text DEFAULT NULL, p_evocation text DEFAULT NULL)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_seau text := '/storage/v1/object/public/place-images/';
  v_id uuid;
BEGIN
  IF v_moi IS NULL OR NOT (_is_admin() OR _est_porteur(v_moi)) THEN
    RAISE EXCEPTION 'porteur' USING ERRCODE = '42501';
  END IF;
  IF EXISTS (SELECT 1 FROM unnest(COALESCE(p_photos, '{}')) u
             WHERE u NOT LIKE '%' || v_seau || 'places/' || v_moi || '/%')
     OR p_voix NOT LIKE '%' || v_seau || v_moi || '/recits/%' THEN
    RAISE EXCEPTION 'fichier' USING ERRCODE = '22023';
  END IF;
  INSERT INTO recits (auteur, titre, texte, photos, voix, emotion, evocation)
  VALUES (v_moi, btrim(p_titre), NULLIF(btrim(p_texte), ''), COALESCE(p_photos, '{}'), p_voix, p_emotion,
          NULLIF(btrim(p_evocation), ''))
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$function$;

-- Le Campement : le fil (7 derniers jours) ou l'archive (plus vieux, par pages, avant p_avant).
-- Hors des Porteurs : rien que de quoi dessiner la porte (combien, et quelques avatars à flouter).
CREATE FUNCTION public.campement(p_archive boolean DEFAULT false, p_avant timestamptz DEFAULT NULL)
 RETURNS json
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  IF v_moi IS NULL OR NOT (_is_admin() OR _est_porteur(v_moi)) THEN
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
        'moi', r.auteur = v_moi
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

-- Lever sa chope à un récit : une de plus à chaque geste. La première prévient l'auteur.
CREATE FUNCTION public.lever_chope(p_recit uuid)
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
  IF v_moi IS NULL OR NOT (_is_admin() OR _est_porteur(v_moi)) THEN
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

-- Retirer un récit : son auteur, ou l'équipe (la modération, comme Messages).
CREATE FUNCTION public.retirer_recit(p_recit uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  UPDATE recits SET masque = true
  WHERE id = p_recit AND (auteur = (auth.uid())::text OR _is_admin());
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
END;
$function$;

REVOKE ALL ON FUNCTION public.partager_recit(text, text, text[], text, text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.campement(boolean, timestamptz) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.lever_chope(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.retirer_recit(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.partager_recit(text, text, text[], text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.campement(boolean, timestamptz) TO authenticated;
GRANT EXECUTE ON FUNCTION public.lever_chope(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.retirer_recit(uuid) TO authenticated;
