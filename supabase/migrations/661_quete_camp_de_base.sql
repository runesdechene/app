-- WHY: la feuille d'une quête devient son camp de base, public (Uriel, 21/12, maquette validée) :
--      « J'en suis », les partants, le rendez-vous fixé par l'auteur, et « On s'organise », le même
--      carnet que sous un récit. De la vie publique, pas de groupe privé.
--   1. quetes : rdv_heure, rdv_lieu, rdv_mot (le jour reste `debut`).
--   2. partants_quete + basculer_partant : un toucher, l'auteur prévenu une fois par personne.
--   3. fixer_rendez_vous : l'auteur seul ; les partants sont prévenus.
--   4. mots_quete, coeurs_mot_quete et leurs RPC : copiés de la 655 (récit → quête), la garde du
--      camp (`_au_camp`) gardée. L'auteur de la quête est prévenu d'un mot, comme celui d'un récit.
--   5. _quete_json (live copiée entière, 660) : le rendez-vous, les partants, « j'en suis », les mots.
--   6. _notification_v2 (live copiée entière, 655) : cinq types de plus.
-- SCHEMA CHECKED (21/12/2026, information_schema et définitions live) :
--   quetes(id uuid, auteur text, marque, titre, description, photo, quand, debut, fin_saisie, fin,
--     issue, souvenir, cree_le, modifie_le) ; users(id, display_name, first_name, avatar_url) ;
--   _au_camp(text) ; notify(text, text, jsonb) ; _is_staff() ; user_public_name(text, text, text).

-- 1. Le rendez-vous.
ALTER TABLE public.quetes
  ADD COLUMN rdv_heure time,
  ADD COLUMN rdv_lieu text CHECK (char_length(rdv_lieu) <= 80),
  ADD COLUMN rdv_mot text CHECK (char_length(rdv_mot) <= 200);

-- 2. Les partants.
CREATE TABLE public.partants_quete (
  quete_id uuid NOT NULL REFERENCES public.quetes(id) ON DELETE CASCADE,
  user_id varchar NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  cree_le timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (quete_id, user_id)
);
ALTER TABLE public.partants_quete ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.partants_quete FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.basculer_partant(p_id uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_auteur text;
  v_titre text;
  v_en_suis boolean;
  v_nom text;
BEGIN
  IF NOT _au_camp(v_moi) THEN
    RAISE EXCEPTION 'porteur' USING ERRCODE = '42501';
  END IF;
  SELECT auteur, titre INTO v_auteur, v_titre FROM quetes
   WHERE id = p_id AND issue IS NULL AND fin >= _aujourdhui();
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  IF v_auteur = v_moi THEN
    RAISE EXCEPTION 'Ta propre quête' USING ERRCODE = '22023';
  END IF;

  DELETE FROM partants_quete WHERE quete_id = p_id AND user_id = v_moi;
  v_en_suis := NOT FOUND;
  IF v_en_suis THEN
    INSERT INTO partants_quete (quete_id, user_id) VALUES (p_id, v_moi);
    -- Prévenir une seule fois par personne : partir puis revenir n'envoie rien de plus.
    IF NOT EXISTS (SELECT 1 FROM notifications
                   WHERE recipient_id = v_auteur AND type = 'partant_quete'
                     AND data->>'actorId' = v_moi AND data->>'evenement' = 'quete:' || p_id) THEN
      BEGIN
        SELECT user_public_name(u.id, u.display_name, u.first_name) INTO v_nom FROM users u WHERE u.id = v_moi;
        PERFORM notify(v_auteur, 'partant_quete', jsonb_build_object(
          'actorName', v_nom, 'actorId', v_moi, 'evenement', 'quete:' || p_id, 'extrait', v_titre));
      EXCEPTION WHEN others THEN
        RAISE WARNING 'basculer_partant : notification en échec (%)', SQLERRM;
      END;
    END IF;
  END IF;
  RETURN json_build_object('en_suis', v_en_suis);
END;
$function$;

-- 3. Le rendez-vous, fixé par l'auteur ; un champ vide l'efface.
CREATE OR REPLACE FUNCTION public.fixer_rendez_vous(p_id uuid, p_heure time DEFAULT NULL::time,
  p_lieu text DEFAULT NULL::text, p_mot text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_lieu text := NULLIF(btrim(p_lieu), '');
  v_mot text := NULLIF(btrim(p_mot), '');
  v_titre text;
  v_avant text;
  v_nom text;
  v_partant text;
BEGIN
  IF char_length(v_lieu) > 80 OR char_length(v_mot) > 200 THEN
    RAISE EXCEPTION 'rendez-vous' USING ERRCODE = '22023';
  END IF;
  SELECT titre, concat_ws('|', rdv_heure, rdv_lieu, rdv_mot) INTO v_titre, v_avant FROM quetes
   WHERE id = p_id AND auteur = v_moi AND issue IS NULL;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  UPDATE quetes SET rdv_heure = p_heure, rdv_lieu = v_lieu, rdv_mot = v_mot, modifie_le = now()
   WHERE id = p_id;

  -- Les partants sont prévenus d'un vrai changement ; un échec ici n'empêche pas le rendez-vous.
  IF v_avant IS DISTINCT FROM concat_ws('|', p_heure, v_lieu, v_mot) THEN
    BEGIN
      SELECT user_public_name(u.id, u.display_name, u.first_name) INTO v_nom FROM users u WHERE u.id = v_moi;
      FOR v_partant IN SELECT user_id FROM partants_quete WHERE quete_id = p_id LOOP
        PERFORM notify(v_partant, 'rdv_quete', jsonb_build_object(
          'actorName', v_nom, 'actorId', v_moi, 'evenement', 'quete:' || p_id, 'extrait', v_titre));
      END LOOP;
    EXCEPTION WHEN others THEN
      RAISE WARNING 'fixer_rendez_vous : notification en échec (%)', SQLERRM;
    END;
  END IF;
END;
$function$;

-- 4. « On s'organise » : le carnet d'une quête (copie de la 655, récit → quête).
CREATE TABLE public.mots_quete (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  quete_id uuid NOT NULL REFERENCES public.quetes(id) ON DELETE CASCADE,
  user_id varchar NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  texte text NOT NULL,
  images jsonb NOT NULL DEFAULT '[]'::jsonb,
  parent_id bigint REFERENCES public.mots_quete(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX mots_quete_quete ON public.mots_quete (quete_id, created_at);
CREATE INDEX mots_quete_parent ON public.mots_quete (parent_id);
CREATE INDEX mots_quete_auteur ON public.mots_quete (user_id, created_at);

CREATE TABLE public.coeurs_mot_quete (
  mot_id bigint NOT NULL REFERENCES public.mots_quete(id) ON DELETE CASCADE,
  user_id varchar NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  nombre int NOT NULL DEFAULT 1 CHECK (nombre > 0),
  premier_le timestamptz NOT NULL DEFAULT now(),
  dernier_le timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (mot_id, user_id)
);

ALTER TABLE public.mots_quete ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coeurs_mot_quete ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.mots_quete, public.coeurs_mot_quete FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public._mot_quete(p_id bigint)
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
    'coeurs', (SELECT COALESCE(sum(nombre), 0) FROM coeurs_mot_quete WHERE mot_id = c.id),
    'miens', (SELECT COALESCE(sum(nombre), 0) FROM coeurs_mot_quete
              WHERE mot_id = c.id AND user_id = (auth.uid())::text),
    'aMoi', c.user_id = (auth.uid())::text)
  FROM mots_quete c JOIN users u ON u.id = c.user_id
  WHERE c.id = p_id;
$function$;

CREATE OR REPLACE FUNCTION public.carnet_de_quete(p_id uuid, p_limite integer DEFAULT NULL::integer)
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT CASE WHEN NOT _au_camp((auth.uid())::text)
              OR NOT EXISTS (SELECT 1 FROM quetes WHERE id = p_id)
         THEN NULL ELSE json_build_object(
    'total', (SELECT count(*) FROM mots_quete WHERE quete_id = p_id),
    'mots', COALESCE((
      SELECT json_agg(m.mot ORDER BY m.created_at DESC)
      FROM (
        SELECT c.created_at,
               (public._mot_quete(c.id)::jsonb || jsonb_build_object('reponses', COALESCE((
                  SELECT jsonb_agg(public._mot_quete(r.id)::jsonb ORDER BY r.created_at)
                  FROM mots_quete r WHERE r.parent_id = c.id), '[]'::jsonb)))::json AS mot
        FROM mots_quete c
        WHERE c.quete_id = p_id AND c.parent_id IS NULL
        ORDER BY c.created_at DESC
        LIMIT least(COALESCE(p_limite, 100), 100)
      ) m), '[]'::json)
  ) END;
$function$;

CREATE OR REPLACE FUNCTION public.ecrire_sous_quete(p_id uuid, p_texte text, p_images jsonb DEFAULT '[]'::jsonb, p_parent bigint DEFAULT NULL::bigint)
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
  v_titre text;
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
  SELECT auteur, titre INTO v_auteur, v_titre FROM quetes WHERE id = p_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  IF v_texte IS NULL OR char_length(v_texte) NOT BETWEEN 1 AND 2000 THEN
    RAISE EXCEPTION 'Un mot de 1 à 2000 signes' USING ERRCODE = '22023';
  END IF;
  IF jsonb_typeof(v_images) <> 'array' OR jsonb_array_length(v_images) > 4 THEN
    RAISE EXCEPTION 'Quatre photos au plus' USING ERRCODE = '22023';
  END IF;
  IF (SELECT count(*) FROM mots_quete
      WHERE user_id = v_moi AND created_at > now() - interval '1 day') >= 30 THEN
    RAISE EXCEPTION 'Trente mots aujourd’hui : reviens demain' USING ERRCODE = 'P0001', HINT = 'limite';
  END IF;

  -- Une réponse à une réponse va sous le mot d'origine : un seul niveau.
  IF v_parent IS NOT NULL THEN
    SELECT parent_id, user_id INTO v_parent_de_parent, v_auteur_parent FROM mots_quete
    WHERE id = v_parent AND quete_id = p_id;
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

  INSERT INTO mots_quete (quete_id, user_id, texte, images, parent_id)
  VALUES (p_id, v_moi, v_texte, v_adresses, v_parent)
  RETURNING id INTO v_id;

  SELECT user_public_name(u.id, u.display_name, u.first_name) INTO v_nom FROM users u WHERE u.id = v_moi;

  -- Celui à qui l'on répond, puis l'auteur de la quête ; un échec ici n'empêche pas le mot de partir.
  BEGIN
    IF v_auteur_parent IS NOT NULL AND v_auteur_parent <> v_moi THEN
      PERFORM notify(v_auteur_parent, 'reponse_quete', jsonb_build_object(
        'actorName', v_nom, 'actorId', v_moi, 'evenement', 'quete:' || p_id, 'motId', v_id,
        'extrait', left(v_texte, 120)));
    END IF;
    IF v_auteur <> v_moi AND v_auteur IS DISTINCT FROM v_auteur_parent THEN
      PERFORM notify(v_auteur, 'mot_quete', jsonb_build_object(
        'actorName', v_nom, 'actorId', v_moi, 'evenement', 'quete:' || p_id, 'motId', v_id,
        'extrait', v_titre));
    END IF;
  EXCEPTION WHEN others THEN
    RAISE WARNING 'ecrire_sous_quete : notification en échec (%)', SQLERRM;
  END;

  RETURN json_build_object('id', v_id);
END;
$function$;

CREATE OR REPLACE FUNCTION public.basculer_coeur_mot_quete(p_id bigint)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_auteur text;
  v_quete uuid;
  v_aime boolean;
  v_nom text;
BEGIN
  IF NOT _au_camp(v_moi) THEN
    RAISE EXCEPTION 'porteur' USING ERRCODE = '42501';
  END IF;
  SELECT user_id, quete_id INTO v_auteur, v_quete FROM mots_quete WHERE id = p_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  IF v_auteur = v_moi THEN
    RAISE EXCEPTION 'On ne s’envoie pas de cœurs' USING ERRCODE = '22023';
  END IF;

  DELETE FROM coeurs_mot_quete WHERE mot_id = p_id AND user_id = v_moi;
  v_aime := NOT FOUND;
  IF v_aime THEN
    INSERT INTO coeurs_mot_quete (mot_id, user_id) VALUES (p_id, v_moi);
    IF NOT EXISTS (SELECT 1 FROM notifications
                   WHERE recipient_id = v_auteur AND type = 'coeur_mot_quete'
                     AND data->>'actorId' = v_moi AND data->>'motId' = p_id::text) THEN
      BEGIN
        SELECT user_public_name(u.id, u.display_name, u.first_name) INTO v_nom FROM users u WHERE u.id = v_moi;
        PERFORM notify(v_auteur, 'coeur_mot_quete', jsonb_build_object(
          'actorName', v_nom, 'actorId', v_moi, 'evenement', 'quete:' || v_quete, 'motId', p_id));
      EXCEPTION WHEN others THEN
        RAISE WARNING 'basculer_coeur_mot_quete : notification en échec (%)', SQLERRM;
      END;
    END IF;
  END IF;

  RETURN json_build_object(
    'coeurs', (SELECT count(*) FROM coeurs_mot_quete WHERE mot_id = p_id),
    'aime', v_aime);
END;
$function$;

CREATE OR REPLACE FUNCTION public.effacer_mot_quete(p_id bigint)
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
  SELECT user_id INTO v_auteur FROM mots_quete WHERE id = p_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  IF v_auteur <> v_moi AND NOT public._is_staff() THEN
    RAISE EXCEPTION 'Seul son auteur peut effacer ce mot' USING ERRCODE = '42501';
  END IF;
  DELETE FROM mots_quete WHERE id = p_id;
  RETURN json_build_object('ok', true);
END;
$function$;

-- 5. Une quête lue (live copiée entière, 660) : le rendez-vous, les partants, « j'en suis », les mots.
CREATE OR REPLACE FUNCTION public._quete_json(q quetes, p_moi text)
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT json_build_object(
    'id', q.id, 'titre', q.titre, 'description', q.description, 'photo', q.photo,
    'quand', q.quand, 'debut', q.debut, 'fin_saisie', q.fin_saisie, 'fin', q.fin,
    'issue', q.issue, 'souvenir', q.souvenir, 'marque', q.marque, 'mienne', q.auteur = p_moi,
    'cree_le', q.cree_le,
    'rdv_heure', to_char(q.rdv_heure, 'HH24:MI'), 'rdv_lieu', q.rdv_lieu, 'rdv_mot', q.rdv_mot,
    'partants', COALESCE((
      SELECT json_agg(json_build_object('id', p.id,
               'nom', user_public_name(p.id, p.display_name, p.first_name), 'avatar', p.avatar_url)
             ORDER BY pq.cree_le)
      FROM partants_quete pq JOIN users p ON p.id = pq.user_id AND p.supprime_le IS NULL
      WHERE pq.quete_id = q.id), '[]'::json),
    'en_suis', EXISTS (SELECT 1 FROM partants_quete WHERE quete_id = q.id AND user_id = p_moi),
    'mots', (SELECT count(*) FROM mots_quete WHERE quete_id = q.id),
    'auteur', json_build_object('id', u.id,
               'nom', user_public_name(u.id, u.display_name, u.first_name), 'avatar', u.avatar_url))
  FROM users u WHERE u.id = q.auteur
$function$;

-- 6. La cloche de la V2 (live copiée entière, 655) : les cinq types d'une quête.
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
    'mot_recit', 'reponse_recit', 'coeur_mot_recit', -- 655
    'partant_quete', 'rdv_quete', 'mot_quete', 'reponse_quete', 'coeur_mot_quete']); -- 661
$function$;

REVOKE ALL ON FUNCTION public._mot_quete(bigint) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.basculer_partant(uuid), public.fixer_rendez_vous(uuid, time, text, text),
  public.carnet_de_quete(uuid, integer), public.ecrire_sous_quete(uuid, text, jsonb, bigint),
  public.basculer_coeur_mot_quete(bigint), public.effacer_mot_quete(bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.basculer_partant(uuid), public.fixer_rendez_vous(uuid, time, text, text),
  public.carnet_de_quete(uuid, integer), public.ecrire_sous_quete(uuid, text, jsonb, bigint),
  public.basculer_coeur_mot_quete(bigint), public.effacer_mot_quete(bigint) TO authenticated;
