-- WHY: Uriel (24/12) : on réagit aux vœux du sapin, comme à un message ou au cap (« une émotion
-- partout, l'applaudissement par défaut », 17/12). Les réactions vivent dans `saluts`, sous la clé
-- 'voeu:<id>', comme le cap ('annonce:<id>') : pas de nouvelle table. Réécrire son vœu garde son id
-- (ON CONFLICT de accrocher_voeu), donc ses réactions ; le décrocher les efface.
--
-- SCHEMA CHECKED (2026-12-24, live, mig 673) : saluts(evenement text, user_id, destinataire NOT NULL,
-- emotion, PK (evenement, user_id)), aucun trigger ; voeux(id, auteur, annee) ;
-- voeux_du_sapin() et decrocher_voeu() copiés du live (= mig 659) ; _compte_emotions, _emoji_de ;
-- reagir_a_l_annonce() (mig 669) pour le geste.

-- Réagir à un vœu de l'année (sans émotion : retirer sa réaction).
CREATE FUNCTION public.reagir_au_voeu(p_voeu uuid, p_emotion text DEFAULT NULL)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_evenement text := 'voeu:' || p_voeu;
  v_auteur text;
BEGIN
  IF v_moi IS NULL THEN
    RAISE EXCEPTION 'Connexion requise' USING ERRCODE = '42501';
  END IF;
  SELECT v.auteur INTO v_auteur FROM voeux v
  WHERE v.id = p_voeu AND v.annee = extract(year FROM _aujourdhui());
  IF v_auteur IS NULL THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  IF p_emotion IS NULL THEN
    DELETE FROM saluts WHERE evenement = v_evenement AND user_id = v_moi;
    RETURN;
  END IF;
  IF _emoji_de(p_emotion) IS NULL THEN
    RAISE EXCEPTION 'Émotion inconnue' USING ERRCODE = '22023';
  END IF;
  INSERT INTO saluts (evenement, user_id, destinataire, emotion)
  VALUES (v_evenement, v_moi, v_auteur, p_emotion)
  ON CONFLICT (evenement, user_id) DO UPDATE SET emotion = EXCLUDED.emotion;
END;
$function$;

-- Le sapin de l'année, chaque vœu avec ses réactions (combien de chaque, et la mienne).
CREATE OR REPLACE FUNCTION public.voeux_du_sapin()
 RETURNS json
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  IF v_moi IS NULL THEN
    RAISE EXCEPTION 'connexion' USING ERRCODE = '42501';
  END IF;
  RETURN (SELECT COALESCE(json_agg(json_build_object(
            'id', v.id, 'texte', v.texte, 'mien', v.auteur = v_moi,
            'auteur', json_build_object('id', u.id,
                       'nom', user_public_name(u.id, u.display_name, u.first_name), 'avatar', u.avatar_url),
            'emotions', _compte_emotions(ARRAY(SELECT s.emotion FROM saluts s WHERE s.evenement = 'voeu:' || v.id)),
            'mienne', (SELECT s.emotion FROM saluts s WHERE s.evenement = 'voeu:' || v.id AND s.user_id = v_moi))
          ORDER BY v.auteur = v_moi DESC, v.cree_le DESC), '[]')
          FROM voeux v JOIN users u ON u.id = v.auteur AND u.supprime_le IS NULL
          WHERE v.annee = extract(year FROM _aujourdhui()));
END;
$function$;

-- Décrocher un vœu : le sien, ou n'importe lequel pour l'équipe ; ses réactions partent avec.
CREATE OR REPLACE FUNCTION public.decrocher_voeu(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  DELETE FROM voeux WHERE id = p_id AND (auteur = (auth.uid())::text OR _is_admin());
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  DELETE FROM saluts WHERE evenement = 'voeu:' || p_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.reagir_au_voeu(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reagir_au_voeu(uuid, text) TO authenticated;
