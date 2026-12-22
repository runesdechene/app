-- WHY: Uriel (22/12) : on réagit au cap de la marque, dans la tente du camp, comme à un message ou
-- à un récit (« une émotion partout, l'applaudissement par défaut », 17/12). Les réactions vivent
-- dans `saluts`, sous la clé 'annonce:<id>', comme celles des messages ('message:<id>') : pas de
-- nouvelle table. Pas de notification : l'auteur du cap est la marque.
--
-- SCHEMA CHECKED (2026-12-22, live) : saluts(evenement text, user_id, destinataire NOT NULL,
-- created_at, nombre DEFAULT 1, emotion DEFAULT 'applaudir', CHECK _emoji_de(emotion) IS NOT NULL,
-- PK (evenement, user_id)) ; announcements(id uuid, status, channels jsonb, created_by NULL) ;
-- _compte_emotions(p_emotions text[]) et la lecture des réactions copiées de registre() ;
-- reagir_au_message() pour le geste.

-- Réagir au cap, ou à une annonce de la tente (sans émotion : retirer sa réaction).
CREATE FUNCTION public.reagir_a_l_annonce(p_annonce uuid, p_emotion text DEFAULT NULL)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_evenement text := 'annonce:' || p_annonce;
  v_auteur varchar;
BEGIN
  IF v_moi IS NULL THEN
    RAISE EXCEPTION 'Connexion requise' USING ERRCODE = '42501';
  END IF;
  -- Ce que la tente montre : publié dans l'appli, signé.
  SELECT a.created_by INTO v_auteur FROM announcements a
  WHERE a.id = p_annonce AND a.status = 'published' AND a.channels->>'app' = 'published';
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

-- Les réactions d'une annonce : qui (du premier au dernier), combien de chaque, et la mienne.
CREATE FUNCTION public.reactions_a_l_annonce(p_annonce uuid)
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT json_build_object(
    'reactions', COALESCE((
      SELECT json_agg(json_build_object('id', v.id, 'nom', user_public_name(v.id, v.display_name, v.first_name),
                                        'avatar', v.avatar_url, 'emotion', s.emotion)
                      ORDER BY s.created_at)
      FROM saluts s JOIN users v ON v.id = s.user_id
      WHERE s.evenement = 'annonce:' || p_annonce AND v.supprime_le IS NULL), '[]'::json),
    'emotions', _compte_emotions(ARRAY(SELECT s.emotion FROM saluts s WHERE s.evenement = 'annonce:' || p_annonce)),
    'mienne', (SELECT s.emotion FROM saluts s
               WHERE s.evenement = 'annonce:' || p_annonce AND s.user_id = (auth.uid())::text));
$function$;

REVOKE ALL ON FUNCTION public.reagir_a_l_annonce(uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.reactions_a_l_annonce(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reagir_a_l_annonce(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reactions_a_l_annonce(uuid) TO authenticated;
