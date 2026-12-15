-- WHY: Le Campement, tranche 2 (spec 2026-10-22-campement-design.md §5) : au bout du fil, la page
--      « Le camp ». Le coin du feu (en ligne, passés ce soir, conteurs de la semaine), le mot au camp
--      (texte ou voix, un par personne, 24 h ou jusqu'au suivant), trois chiffres de la semaine et
--      les hauts faits (un premier Fragment, un palier de lieux découverts), où l'on lève sa chope.
--      Comme la 613 : tout passe par des fonctions, les tables n'ont aucune politique.
--      Fermé comme `campement` (mig 615) : seuls les admins entrent tant qu'on ne l'ouvre pas.
--      Pour ouvrir : reprendre `le_camp` sans le bloc `bientot`.
-- SCHEMA CHECKED (live, 15/12) : users(id varchar, display_name, first_name, avatar_url) ;
--      user_fragments(user_id, fragment_id, unlocked_at) ; title_fragments(id, name, visible) ;
--      places_discovered(user_id, place_id, discovered_at), index par date ; places(id, title) ;
--      recits(id, auteur, titre, masque, created_at) ; chopes(recit, nombre) ; _est_porteur(text),
--      _is_admin(), user_public_name(text, text, text) ; la voix sous <moi>/recits/ (mig 614).

-- Qui est passé au coin du feu, et quand : posé à chaque passage au Campement.
CREATE TABLE public.au_feu (
  user_id varchar PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  vu_a timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.au_feu ENABLE ROW LEVEL SECURITY;

-- Le mot au camp : un par personne, le suivant remplace le précédent ; il se lit 24 h.
CREATE TABLE public.mots_au_camp (
  auteur varchar PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  texte text CHECK (char_length(texte) <= 140),
  voix text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (btrim(COALESCE(texte, '')) <> '' OR voix IS NOT NULL)
);
ALTER TABLE public.mots_au_camp ENABLE ROW LEVEL SECURITY;

-- La chope levée pour un haut fait. `fait` = 'fragment:<qui>' ou 'lieux:<qui>:<palier>'.
CREATE TABLE public.chopes_faits (
  fait text NOT NULL CHECK (fait ~ '^(fragment:[^:]+|lieux:[^:]+:[0-9]+)$'),
  user_id varchar NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  nombre int NOT NULL DEFAULT 1 CHECK (nombre > 0),
  PRIMARY KEY (fait, user_id)
);
ALTER TABLE public.chopes_faits ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public._au_camp(p_moi text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT p_moi IS NOT NULL AND (_is_admin() OR _est_porteur(p_moi));
$function$;
REVOKE ALL ON FUNCTION public._au_camp(text) FROM PUBLIC, anon, authenticated;

-- Passer au coin du feu : l'appli l'appelle en ouvrant le Campement, puis de temps en temps.
CREATE FUNCTION public.passer_au_feu()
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
  INSERT INTO au_feu (user_id) VALUES (v_moi)
  ON CONFLICT (user_id) DO UPDATE SET vu_a = now();
END;
$function$;

-- Poser son mot : un texte ou une voix (dans mon dossier, comme un récit, mig 614).
CREATE FUNCTION public.poser_mot(p_texte text DEFAULT NULL, p_voix text DEFAULT NULL)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_seau text := 'https://ukpapqssgsxirsgmcvof.supabase.co/storage/v1/object/public/place-images/';
BEGIN
  IF NOT _au_camp(v_moi) THEN
    RAISE EXCEPTION 'porteur' USING ERRCODE = '42501';
  END IF;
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

-- Retirer son mot ; l'équipe peut retirer celui d'un autre (la modération, comme les récits).
CREATE FUNCTION public.retirer_mot(p_auteur text DEFAULT NULL)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  IF v_moi IS NULL OR (p_auteur IS NOT NULL AND p_auteur <> v_moi AND NOT _is_admin()) THEN
    RAISE EXCEPTION 'Non autorisé' USING ERRCODE = '42501';
  END IF;
  DELETE FROM mots_au_camp WHERE auteur = COALESCE(p_auteur, v_moi);
END;
$function$;

-- Les hauts faits de la semaine, parmi les Porteurs : un premier Fragment, un palier de lieux.
CREATE FUNCTION public._hauts_faits()
 RETURNS TABLE (fait text, qui varchar, genre text, sujet text, palier int, quand timestamptz)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH premiers AS (
    SELECT DISTINCT ON (f.user_id) f.user_id, f.unlocked_at, tf.name
    FROM user_fragments f JOIN title_fragments tf ON tf.id = f.fragment_id AND tf.visible
    ORDER BY f.user_id, f.unlocked_at
  ),
  -- Seuls ceux qui ont découvert cette semaine : on ne compte pas les 50 000 lignes pour rien.
  explorateurs AS (
    SELECT DISTINCT d.user_id FROM places_discovered d
    WHERE d.discovered_at > now() - interval '7 days' AND _est_porteur(d.user_id)
  ),
  rangs AS (
    SELECT d.user_id, d.place_id, d.discovered_at,
           row_number() OVER (PARTITION BY d.user_id ORDER BY d.discovered_at) AS rang
    FROM places_discovered d JOIN explorateurs e USING (user_id)
  )
  SELECT 'fragment:' || p.user_id, p.user_id, 'fragment', p.name, NULL::int, p.unlocked_at
  FROM premiers p WHERE p.unlocked_at > now() - interval '7 days'
  UNION ALL
  SELECT 'lieux:' || r.user_id || ':' || r.rang, r.user_id, 'lieux', pl.title, r.rang::int, r.discovered_at
  FROM rangs r JOIN places pl ON pl.id = r.place_id
  WHERE r.discovered_at > now() - interval '7 days' AND r.rang IN (10, 25, 50, 100, 250, 500, 1000);
$function$;
REVOKE ALL ON FUNCTION public._hauts_faits() FROM PUBLIC, anon, authenticated;

-- Lever sa chope pour un haut fait : à volonté, jamais pour le sien.
CREATE FUNCTION public.lever_chope_fait(p_fait text)
 RETURNS json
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
    RAISE EXCEPTION 'On ne trinque pas avec soi-même' USING ERRCODE = '22023';
  END IF;
  INSERT INTO chopes_faits (fait, user_id) VALUES (p_fait, v_moi)
  ON CONFLICT (fait, user_id) DO UPDATE SET nombre = chopes_faits.nombre + 1;
  RETURN json_build_object(
    'chopes', (SELECT COALESCE(sum(nombre), 0) FROM chopes_faits WHERE fait = p_fait));
END;
$function$;

-- La page du camp, d'un seul appel.
CREATE FUNCTION public.le_camp()
 RETURNS json
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  -- En attendant l'ouverture (mig 615) : l'équipe seule entre.
  IF NOT _is_admin() THEN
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
             m.texte AS mot, m.voix AS mot_voix
      FROM users u
      LEFT JOIN au_feu f ON f.user_id = u.id AND f.vu_a > now() - interval '24 hours'
      LEFT JOIN conteurs c ON c.auteur = u.id
      LEFT JOIN mots m ON m.auteur = u.id
      WHERE (f.user_id IS NOT NULL OR c.auteur IS NOT NULL OR m.auteur IS NOT NULL)
        AND u.supprime_le IS NULL
    ),
    faits AS (
      SELECT h.*, user_public_name(u.id, u.display_name, u.first_name) AS nom, u.avatar_url AS avatar,
             COALESCE((SELECT sum(nombre) FROM chopes_faits c WHERE c.fait = h.fait), 0) AS chopes,
             EXISTS (SELECT 1 FROM chopes_faits c WHERE c.fait = h.fait AND c.user_id = v_moi) AS leve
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
        'chopes', (SELECT COALESCE(sum(c.nombre), 0) FROM chopes c JOIN recits r ON r.id = c.recit
                   WHERE NOT r.masque AND r.created_at > now() - interval '7 days'),
        'nouveaux', (SELECT count(*) FROM _hauts_faits() h WHERE h.genre = 'fragment')),
      'hauts_faits', (SELECT COALESCE(json_agg(json_build_object(
          'fait', f.fait, 'qui', f.qui, 'nom', f.nom, 'avatar', f.avatar, 'genre', f.genre,
          'sujet', f.sujet, 'palier', f.palier, 'quand', f.quand, 'chopes', f.chopes, 'leve', f.leve)
          ORDER BY f.quand DESC), '[]') FROM faits f)
    )
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.passer_au_feu() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.poser_mot(text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.retirer_mot(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.lever_chope_fait(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.le_camp() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.passer_au_feu() TO authenticated;
GRANT EXECUTE ON FUNCTION public.poser_mot(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.retirer_mot(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.lever_chope_fait(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.le_camp() TO authenticated;
