-- WHY: Uriel (15/12) : on réagit au mot d'un autre au coin du feu. Une émotion (et un petit mot,
-- si on veut) à la vue de tout le camp ; l'auteur la reçoit en murmure, qui cite son mot. On peut
-- aussi lui répondre en murmure, sans réagir en public. Maquette « Réagir à un mot » (15/12).
--
-- SCHEMA CHECKED (2026-12-15, live) : mots_au_camp(auteur varchar PK, texte, voix, created_at) ;
-- murmures(id, de, a, texte, cree_le, lu_le, modifie_le, retire_le) ; le_camp() et conversation()
-- copiées entières depuis le live ; les huit émotions sont celles des récits (mig 613).

-- Une réaction par personne et par mot. `mot_le` dit quel mot : un mot reposé (poser_mot écrase
-- la ligne) a une autre heure, et ses anciennes réactions ne s'affichent plus.
CREATE TABLE public.reactions_mots (
  auteur varchar NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  qui varchar NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  mot_le timestamptz NOT NULL,
  emotion text NOT NULL CHECK (emotion IN
    ('emerveille', 'intrigue', 'emu', 'fier', 'songeur', 'amuse', 'en_colere', 'degoute')),
  note text CHECK (char_length(note) <= 80),
  quand timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (auteur, qui)
);
ALTER TABLE public.reactions_mots ENABLE ROW LEVEL SECURITY; -- aucune politique : lue par le_camp()

-- Le mot qu'un murmure cite : { texte, voix }.
ALTER TABLE public.murmures ADD COLUMN cite jsonb;

-- L'émoji d'une émotion, pour le texte du murmure (l'appli a la même liste, lib/emotions.ts).
CREATE FUNCTION public._emoji_de(p_emotion text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
  SELECT CASE p_emotion
    WHEN 'emerveille' THEN '🤩' WHEN 'intrigue' THEN '🤔' WHEN 'emu' THEN '🥹' WHEN 'fier' THEN '😌'
    WHEN 'songeur' THEN '💭' WHEN 'amuse' THEN '😄' WHEN 'en_colere' THEN '😠' WHEN 'degoute' THEN '🤢'
  END;
$function$;

-- Le mot du jour de quelqu'un d'autre, s'il est encore au camp.
CREATE FUNCTION public._mot_a_viser(p_auteur text)
 RETURNS mots_au_camp
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_mot mots_au_camp;
BEGIN
  IF NOT _au_camp(v_moi) THEN
    RAISE EXCEPTION 'porteur' USING ERRCODE = '42501';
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

-- Réagir au mot de quelqu'un (sans émotion : retirer sa réaction). La première réaction à un mot
-- part aussi en murmure chez son auteur ; changer d'émotion ensuite ne le dérange plus.
CREATE FUNCTION public.reagir_au_mot(p_auteur text, p_emotion text DEFAULT NULL, p_note text DEFAULT NULL)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_mot mots_au_camp := _mot_a_viser(p_auteur);
  v_note text := NULLIF(btrim(p_note), '');
  v_nouvelle boolean;
BEGIN
  IF p_emotion IS NULL THEN
    DELETE FROM reactions_mots WHERE auteur = p_auteur AND qui = v_moi;
    RETURN;
  END IF;
  IF _emoji_de(p_emotion) IS NULL OR char_length(v_note) > 80 THEN
    RAISE EXCEPTION 'Réaction invalide' USING ERRCODE = '22023';
  END IF;
  v_nouvelle := NOT EXISTS (SELECT 1 FROM reactions_mots
                            WHERE auteur = p_auteur AND qui = v_moi AND mot_le = v_mot.created_at);
  INSERT INTO reactions_mots (auteur, qui, mot_le, emotion, note)
  VALUES (p_auteur, v_moi, v_mot.created_at, p_emotion, v_note)
  ON CONFLICT (auteur, qui) DO UPDATE
    SET mot_le = EXCLUDED.mot_le, emotion = EXCLUDED.emotion, note = EXCLUDED.note, quand = now();
  IF v_nouvelle THEN
    INSERT INTO murmures (de, a, texte, cite)
    VALUES (v_moi, p_auteur, _emoji_de(p_emotion) || COALESCE(' ' || v_note, ''),
            jsonb_build_object('texte', v_mot.texte, 'voix', v_mot.voix));
  END IF;
END;
$function$;

-- Répondre au mot de quelqu'un, en murmure : le murmure cite le mot.
CREATE FUNCTION public.repondre_au_mot(p_auteur text, p_texte text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_mot mots_au_camp := _mot_a_viser(p_auteur);
  v_texte text := btrim(p_texte);
BEGIN
  IF v_texte IS NULL OR char_length(v_texte) NOT BETWEEN 1 AND 1000 THEN
    RAISE EXCEPTION 'Murmure vide ou trop long' USING ERRCODE = '22023';
  END IF;
  INSERT INTO murmures (de, a, texte, cite)
  VALUES (v_moi, p_auteur, v_texte, jsonb_build_object('texte', v_mot.texte, 'voix', v_mot.voix));
END;
$function$;

REVOKE ALL ON FUNCTION public._emoji_de(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._mot_a_viser(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.reagir_au_mot(text, text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.repondre_au_mot(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reagir_au_mot(text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.repondre_au_mot(text, text) TO authenticated;

-- Une conversation dit aussi le mot que cite un murmure.
CREATE OR REPLACE FUNCTION public.conversation(p_avec text, p_limite integer DEFAULT 100)
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT COALESCE(json_agg(json_build_object(
      'id', m.id, 'texte', m.texte, 'quand', m.cree_le,
      'deMoi', m.de = (auth.uid())::text, 'luLe', m.lu_le,
      'modifie', m.modifie_le IS NOT NULL, 'retire', m.retire_le IS NOT NULL, 'cite', m.cite)
    ORDER BY m.cree_le, m.id), '[]'::json)
  FROM (
    SELECT * FROM murmures
    WHERE (de = (auth.uid())::text AND a = p_avec) OR (de = p_avec AND a = (auth.uid())::text)
    ORDER BY cree_le DESC, id DESC
    LIMIT least(greatest(p_limite, 1), 300)
  ) m;
$function$;

-- Le camp : sous chaque mot, ses réactions.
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
             m.texte AS mot, m.voix AS mot_voix,
             -- 622 : qui a réagi à son mot (un nouveau mot repart de zéro), à la vue de tous.
             (SELECT COALESCE(json_agg(json_build_object(
                 'qui', r.qui, 'nom', user_public_name(ru.id, ru.display_name, ru.first_name),
                 'avatar', ru.avatar_url, 'emotion', r.emotion, 'note', r.note, 'moi', r.qui = v_moi)
                 ORDER BY r.quand), '[]')
              FROM reactions_mots r JOIN users ru ON ru.id = r.qui
              WHERE r.auteur = u.id AND r.mot_le = m.created_at AND ru.supprime_le IS NULL) AS reactions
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
