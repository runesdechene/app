-- WHY: les commentaires d'un récit (Uriel, 21/12 : « échanger de manière pérenne sur un récit »,
--      maquette « Les commentaires d'un récit »). Un récit reçoit le même carnet qu'un lieu ou qu'une
--      mise à jour : des mots, un niveau de réponses, quatre photos au plus, un cœur par personne sur
--      un mot. Copie de la 478 (carnet des mises à jour), la note remplacée par le récit.
--   1. mots_recit, coeurs_mot_recit : RLS active, aucune policy — tout passe par les RPC ci-dessous.
--   2. _mot_recit(id) : un mot, comme _mot_mise_a_jour (478).
--   3. carnet_du_recit / ecrire_sous_recit / basculer_coeur_mot_recit / effacer_mot_recit : copiées
--      de carnet_de_mise_a_jour, ecrire_sous_mise_a_jour, basculer_coeur_mot_mise_a_jour,
--      effacer_mot_mise_a_jour (478), la note remplacée par le récit. Ajouté : la garde du camp
--      (`_au_camp`, comme reagir_au_recit) et un récit masqué introuvable. Retiré : les cœurs sur la
--      note (un récit a ses émotions) et l'alerte aux admins.
--   4. Les notifications : mot_recit (l'auteur du récit, à chaque mot d'un autre), reponse_recit (à
--      qui l'on répond), coeur_mot_recit (l'auteur du mot, une fois par personne). `evenement` vaut
--      'recit:<id>', comme le salut d'un récit (630).
--   5. _notification_v2 (live copiée entière, lue le 21/12) : les trois types entrent dans la cloche.
-- SCHEMA CHECKED (21/12/2026, information_schema et définitions live) :
--   recits(id uuid, auteur varchar, titre text, masque boolean, …) ;
--   mots_mise_a_jour(id bigint, mise_a_jour_id bigint, user_id varchar, texte text, images jsonb,
--     parent_id bigint, created_at timestamptz) ; notifications(id int, recipient_id text, type text,
--     data jsonb, read boolean, created_at timestamptz) ; users(id varchar, display_name, first_name,
--     avatar_url) ; storage.objects(bucket_id, name) ; _au_camp(text) ; notify(text, text, jsonb) ;
--   _is_staff() ; user_public_name(text, text, text).

CREATE TABLE public.mots_recit (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  recit_id uuid NOT NULL REFERENCES public.recits(id) ON DELETE CASCADE,
  user_id varchar NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  texte text NOT NULL,
  images jsonb NOT NULL DEFAULT '[]'::jsonb,
  parent_id bigint REFERENCES public.mots_recit(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX mots_recit_recit ON public.mots_recit (recit_id, created_at);
CREATE INDEX mots_recit_parent ON public.mots_recit (parent_id);
CREATE INDEX mots_recit_auteur ON public.mots_recit (user_id, created_at);

CREATE TABLE public.coeurs_mot_recit (
  mot_id bigint NOT NULL REFERENCES public.mots_recit(id) ON DELETE CASCADE,
  user_id varchar NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  nombre int NOT NULL DEFAULT 1 CHECK (nombre > 0),
  premier_le timestamptz NOT NULL DEFAULT now(),
  dernier_le timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (mot_id, user_id)
);

ALTER TABLE public.mots_recit ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coeurs_mot_recit ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.mots_recit, public.coeurs_mot_recit FROM PUBLIC, anon, authenticated;

-- 2. Un mot (copie de _mot_mise_a_jour, 478).
CREATE OR REPLACE FUNCTION public._mot_recit(p_id bigint)
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT json_build_object(
    'id', c.id,
    'quand', c.created_at,
    'texte', c.texte,
    'qui', json_build_object('id', u.id, 'nom', user_public_name(u.id, u.display_name, u.first_name),
                             'avatar', u.avatar_url),
    'venu', false,
    'photos', COALESCE((SELECT json_agg(COALESCE(i->>'url', i #>> '{}'))
                        FROM jsonb_array_elements(CASE WHEN jsonb_typeof(c.images) = 'array'
                                                       THEN c.images ELSE '[]'::jsonb END) i), '[]'::json),
    'coeurs', (SELECT COALESCE(sum(nombre), 0) FROM coeurs_mot_recit WHERE mot_id = c.id),
    'miens', (SELECT COALESCE(sum(nombre), 0) FROM coeurs_mot_recit
              WHERE mot_id = c.id AND user_id = (auth.uid())::text),
    'aMoi', c.user_id = (auth.uid())::text)
  FROM mots_recit c JOIN users u ON u.id = c.user_id
  WHERE c.id = p_id;
$function$;

-- 3a. Le carnet d'un récit (copie de carnet_de_mise_a_jour) : réservé au camp, comme le récit.
CREATE OR REPLACE FUNCTION public.carnet_du_recit(p_id uuid, p_limite integer DEFAULT NULL::integer)
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT CASE WHEN NOT _au_camp((auth.uid())::text)
              OR NOT EXISTS (SELECT 1 FROM recits WHERE id = p_id AND NOT masque)
         THEN NULL ELSE json_build_object(
    'total', (SELECT count(*) FROM mots_recit WHERE recit_id = p_id),
    'mots', COALESCE((
      SELECT json_agg(m.mot ORDER BY m.created_at DESC)
      FROM (
        SELECT c.created_at,
               (public._mot_recit(c.id)::jsonb || jsonb_build_object('reponses', COALESCE((
                  SELECT jsonb_agg(public._mot_recit(r.id)::jsonb ORDER BY r.created_at)
                  FROM mots_recit r WHERE r.parent_id = c.id), '[]'::jsonb)))::json AS mot
        FROM mots_recit c
        WHERE c.recit_id = p_id AND c.parent_id IS NULL
        ORDER BY c.created_at DESC
        LIMIT least(COALESCE(p_limite, 100), 100)
      ) m), '[]'::json)
  ) END;
$function$;

-- 3b. Écrire sous un récit (copie de ecrire_sous_mise_a_jour).
CREATE OR REPLACE FUNCTION public.ecrire_sous_recit(p_id uuid, p_texte text, p_images jsonb DEFAULT '[]'::jsonb, p_parent bigint DEFAULT NULL::bigint)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_texte text := btrim(p_texte);
  v_images jsonb := COALESCE(p_images, '[]'::jsonb);
  v_auteur text;
  v_parent bigint := p_parent;
  v_parent_de_parent bigint;
  v_auteur_parent text;
  v_dossier text;
  v_fichier text;
  v_image jsonb;
  v_adresses jsonb := '[]'::jsonb;
  v_id bigint;
  v_nom text;
BEGIN
  IF NOT _au_camp(v_moi) THEN
    RAISE EXCEPTION 'porteur' USING ERRCODE = '42501';
  END IF;
  SELECT auteur INTO v_auteur FROM recits WHERE id = p_id AND NOT masque;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  IF v_texte IS NULL OR char_length(v_texte) NOT BETWEEN 1 AND 2000 THEN
    RAISE EXCEPTION 'Un mot de 1 à 2000 signes' USING ERRCODE = '22023';
  END IF;
  IF jsonb_typeof(v_images) <> 'array' OR jsonb_array_length(v_images) > 4 THEN
    RAISE EXCEPTION 'Quatre photos au plus' USING ERRCODE = '22023';
  END IF;
  IF (SELECT count(*) FROM mots_recit
      WHERE user_id = v_moi AND created_at > now() - interval '1 day') >= 30 THEN
    RAISE EXCEPTION 'Trente mots aujourd’hui : reviens demain' USING ERRCODE = 'P0001', HINT = 'limite';
  END IF;

  -- Une réponse à une réponse va sous le mot d'origine : un seul niveau.
  IF v_parent IS NOT NULL THEN
    SELECT parent_id, user_id INTO v_parent_de_parent, v_auteur_parent FROM mots_recit
    WHERE id = v_parent AND recit_id = p_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Ce mot n’existe plus' USING ERRCODE = 'P0002';
    END IF;
    IF v_parent_de_parent IS NOT NULL THEN
      v_parent := v_parent_de_parent;
    END IF;
  END IF;

  -- Les photos : les mêmes contrôles qu'à l'ajout d'un lieu (381), dans le même dossier.
  v_dossier := 'https://ukpapqssgsxirsgmcvof.supabase.co/storage/v1/object/public/place-images/places/'
               || v_moi || '/';
  FOR v_image IN SELECT * FROM jsonb_array_elements(v_images) LOOP
    v_fichier := substr(coalesce(v_image->>'url', ''), length(v_dossier) + 1);
    IF left(coalesce(v_image->>'url', ''), length(v_dossier)) <> v_dossier
       OR v_fichier !~ '^[A-Za-z0-9-]+\.webp$' THEN
      RAISE EXCEPTION 'Photo hors de ton dossier' USING ERRCODE = '22023';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM storage.objects o
                   WHERE o.bucket_id = 'place-images' AND o.name = 'places/' || v_moi || '/' || v_fichier) THEN
      RAISE EXCEPTION 'Photo introuvable' USING ERRCODE = '22023';
    END IF;
    v_adresses := v_adresses || to_jsonb(v_dossier || v_fichier);
  END LOOP;

  INSERT INTO mots_recit (recit_id, user_id, texte, images, parent_id)
  VALUES (p_id, v_moi, v_texte, v_adresses, v_parent)
  RETURNING id INTO v_id;

  SELECT user_public_name(u.id, u.display_name, u.first_name) INTO v_nom FROM users u WHERE u.id = v_moi;

  -- Celui à qui l'on répond, puis l'auteur du récit ; un échec ici n'empêche pas le mot de partir.
  BEGIN
    IF v_auteur_parent IS NOT NULL AND v_auteur_parent <> v_moi THEN
      PERFORM notify(v_auteur_parent, 'reponse_recit', jsonb_build_object(
        'actorName', v_nom, 'actorId', v_moi, 'evenement', 'recit:' || p_id, 'motId', v_id,
        'extrait', left(v_texte, 120)));
    END IF;
    IF v_auteur <> v_moi AND v_auteur IS DISTINCT FROM v_auteur_parent THEN
      PERFORM notify(v_auteur, 'mot_recit', jsonb_build_object(
        'actorName', v_nom, 'actorId', v_moi, 'evenement', 'recit:' || p_id, 'motId', v_id,
        'extrait', left(v_texte, 120)));
    END IF;
  EXCEPTION WHEN others THEN
    RAISE WARNING 'ecrire_sous_recit : notification en échec (%)', SQLERRM;
  END;

  RETURN json_build_object('id', v_id);
END;
$function$;

-- 3c. Un cœur par personne sur un mot (copie de basculer_coeur_mot_mise_a_jour).
CREATE OR REPLACE FUNCTION public.basculer_coeur_mot_recit(p_id bigint)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_auteur text;
  v_recit uuid;
  v_aime boolean;
  v_nom text;
BEGIN
  IF NOT _au_camp(v_moi) THEN
    RAISE EXCEPTION 'porteur' USING ERRCODE = '42501';
  END IF;
  SELECT m.user_id, m.recit_id INTO v_auteur, v_recit
    FROM mots_recit m JOIN recits r ON r.id = m.recit_id AND NOT r.masque
   WHERE m.id = p_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  IF v_auteur = v_moi THEN
    RAISE EXCEPTION 'On ne s’envoie pas de cœurs' USING ERRCODE = '22023';
  END IF;

  DELETE FROM coeurs_mot_recit WHERE mot_id = p_id AND user_id = v_moi;
  v_aime := NOT FOUND;
  IF v_aime THEN
    INSERT INTO coeurs_mot_recit (mot_id, user_id) VALUES (p_id, v_moi);
    -- Prévenir une seule fois par personne : éteindre puis rallumer n'envoie rien de plus.
    IF NOT EXISTS (SELECT 1 FROM notifications
                   WHERE recipient_id = v_auteur AND type = 'coeur_mot_recit'
                     AND data->>'actorId' = v_moi AND data->>'motId' = p_id::text) THEN
      BEGIN
        SELECT user_public_name(u.id, u.display_name, u.first_name) INTO v_nom FROM users u WHERE u.id = v_moi;
        PERFORM notify(v_auteur, 'coeur_mot_recit', jsonb_build_object(
          'actorName', v_nom, 'actorId', v_moi, 'evenement', 'recit:' || v_recit, 'motId', p_id));
      EXCEPTION WHEN others THEN
        RAISE WARNING 'basculer_coeur_mot_recit : notification en échec (%)', SQLERRM;
      END;
    END IF;
  END IF;

  RETURN json_build_object(
    'coeurs', (SELECT count(*) FROM coeurs_mot_recit WHERE mot_id = p_id),
    'aime', v_aime);
END;
$function$;

-- 3d. Effacer un mot (copie de effacer_mot_mise_a_jour) : son auteur ou l'équipe ; ses réponses
--     partent avec lui.
CREATE OR REPLACE FUNCTION public.effacer_mot_recit(p_id bigint)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_auteur text;
BEGIN
  IF v_moi IS NULL THEN
    RAISE EXCEPTION 'Connexion requise' USING ERRCODE = '42501';
  END IF;
  SELECT user_id INTO v_auteur FROM mots_recit WHERE id = p_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  IF v_auteur <> v_moi AND NOT public._is_staff() THEN
    RAISE EXCEPTION 'Seul son auteur peut effacer ce mot' USING ERRCODE = '42501';
  END IF;
  DELETE FROM mots_recit WHERE id = p_id;
  RETURN json_build_object('ok', true);
END;
$function$;

-- 5. La cloche de la V2 (live copiée entière, 21/12) : les trois types des commentaires d'un récit.
CREATE OR REPLACE FUNCTION public._notification_v2(p_type text)
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE
AS $function$
  SELECT p_type = ANY (ARRAY[
    'like_contribution', 'like_carnet', 'new_carnet', 'description_edited', 'new_photo',
    'new_comment', 'comment_reply', 'place_position_edited', 'exploration',
    'milestone_vues', 'milestone_exploration', 'milestone_likes', 'mention', 'salut',
    'lieu_modifie', 'coeur_mot', 'demande_compagnie', 'demande_acceptee',
    'visite', 'revendication_reprise', 'nouveau_membre', 'enigme_acceptee',
    'mot_mise_a_jour', 'reponse_mise_a_jour', 'coeur_mot_mise_a_jour', 'coeur_mise_a_jour',
    'souvenir', 'reponse_message', -- 531, 637
    'mot_recit', 'reponse_recit', 'coeur_mot_recit']); -- 655
$function$;

REVOKE ALL ON FUNCTION public._mot_recit(bigint) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.carnet_du_recit(uuid, integer) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.ecrire_sous_recit(uuid, text, jsonb, bigint) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.basculer_coeur_mot_recit(bigint) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.effacer_mot_recit(bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.carnet_du_recit(uuid, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.ecrire_sous_recit(uuid, text, jsonb, bigint) TO authenticated;
GRANT EXECUTE ON FUNCTION public.basculer_coeur_mot_recit(bigint) TO authenticated;
GRANT EXECUTE ON FUNCTION public.effacer_mot_recit(bigint) TO authenticated;
