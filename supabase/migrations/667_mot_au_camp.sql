-- WHY: le mot au camp revient (Uriel, 22/12) : un très court texte ou un vocal, qui dure 24 h, lu dans
-- la bulle du coin du feu. La table, poser_mot, retirer_mot et reagir_au_mot n'ont jamais quitté la base.
-- Poser un mot et y réagir s'ouvrent à tout compte (Uriel, 22/12) : poser_mot (616) et _mot_a_viser
-- (622), copiées entières, ne gardent que la garde changée.
-- vie_du_camp() part de 666 (appliquée le 22/12), copiée entière : seul s'ajoute 'mot' aux présents.
-- SCHEMA CHECKED (2026-12-22) : mots_au_camp (auteur, texte, voix, created_at, mig 616) ;
--   reactions_mots (auteur, qui, mot_le, emotion, quand, mig 622) ; lus ainsi par le_camp (mig 648).

CREATE OR REPLACE FUNCTION public.vie_du_camp()
 RETURNS json
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  -- L'essai, c'est l'équipe et ses testeurs (621).
  IF NOT _essai_du_camp(v_moi) THEN
    RETURN json_build_object('bientot', true);
  END IF;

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

CREATE OR REPLACE FUNCTION public.poser_mot(p_texte text DEFAULT NULL, p_voix text DEFAULT NULL)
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
  IF NOT _essai_du_camp(v_moi) THEN
    RAISE EXCEPTION 'Non autorisé' USING ERRCODE = '42501';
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
  IF NOT _essai_du_camp(v_moi) THEN
    RAISE EXCEPTION 'Non autorisé' USING ERRCODE = '42501';
  END IF;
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
