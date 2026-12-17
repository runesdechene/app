-- WHY: Uriel, 17/12 : l'auteur d'un message est prévenu quand on lui répond au Registre (636), comme
-- une mention : dans la cloche et en notification push (« important »). Nouveau type 'reponse_message'.
-- SCHEMA CHECKED (2026-12-17, live) : _notification_v2 et ecrire_au_registre(text,text,text[],bigint)
-- copiées entières de pg_get_functiondef ; notify(p_recipient, p_type, p_data) ; chat_mentions
-- (message_id, user_id). send-email ignore les types qu'il ne connaît pas.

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
    'souvenir', 'reponse_message']); -- 531, 637
$function$;

CREATE OR REPLACE FUNCTION public.ecrire_au_registre(p_canal text, p_texte text, p_mentions text[] DEFAULT '{}'::text[], p_repond_a bigint DEFAULT NULL::bigint)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_texte text := btrim(p_texte);
  v_nom text;
  v_id bigint;
BEGIN
  IF v_moi IS NULL THEN
    RAISE EXCEPTION 'Connexion requise' USING ERRCODE = '42501';
  END IF;
  -- 422 : une Compagnie dont je suis membre est un canal aussi. 620 : le Campement, pour ceux du camp.
  IF p_canal NOT IN ('general', 'bugs')
     AND NOT (p_canal = 'campement' AND public._au_canal_du_camp(v_moi))
     AND public._role_compagnie(p_canal, v_moi) IS NULL THEN
    RAISE EXCEPTION 'Canal inconnu' USING ERRCODE = '22023';
  END IF;
  IF v_texte IS NULL OR char_length(v_texte) = 0 OR char_length(v_texte) > 500 THEN
    RAISE EXCEPTION 'Message vide ou trop long' USING ERRCODE = '22023';
  END IF;
  -- 636 : on répond à un message du même canal, encore là (le canal dit qui peut le lire).
  IF p_repond_a IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM chat_messages c WHERE c.id = p_repond_a AND c.channel = p_canal AND c.retire_le IS NULL
  ) THEN
    RAISE EXCEPTION 'Message introuvable' USING ERRCODE = '22023';
  END IF;
  SELECT user_public_name(u.id, u.display_name, u.first_name) INTO v_nom FROM users u WHERE u.id = v_moi;
  INSERT INTO chat_messages (channel, user_id, user_name, content, repond_a)
  VALUES (p_canal, v_moi, COALESCE(v_nom, 'Explorateur'), v_texte, p_repond_a)
  RETURNING id INTO v_id;

  -- Les mentions : un compte qui existe, dont « @Nom » est bien dans le texte, pas soi-même.
  -- 424 : dans le canal d'une Compagnie, un membre seulement (l'extrait part dans sa cloche).
  INSERT INTO chat_mentions (message_id, user_id)
  SELECT DISTINCT v_id, u.id
  FROM unnest(COALESCE(p_mentions, '{}')) AS m(id)
  JOIN users u ON u.id = m.id
  WHERE u.id <> v_moi
    AND position('@' || user_public_name(u.id, u.display_name, u.first_name) IN v_texte) > 0
    AND (p_canal IN ('general', 'bugs')
         OR (p_canal = 'campement' AND public._au_canal_du_camp(u.id))
         OR public._role_compagnie(p_canal, u.id) IS NOT NULL);

  -- Chaque personne mentionnée est prévenue ; un échec ici n'empêche pas le message de partir.
  BEGIN
    PERFORM notify(m.user_id, 'mention', jsonb_build_object(
      'actorId', v_moi, 'actorName', v_nom, 'canal', p_canal, 'messageId', v_id,
      'extrait', left(v_texte, 140)))
    FROM chat_mentions m WHERE m.message_id = v_id;
  EXCEPTION WHEN others THEN
    RAISE WARNING 'ecrire_au_registre : notification des mentions en échec (%)', SQLERRM;
  END;

  -- 637 : l'auteur du message auquel on répond est prévenu ; ni soi-même, ni deux fois s'il est
  -- aussi mentionné (la mention le prévient déjà).
  IF p_repond_a IS NOT NULL THEN
    BEGIN
      PERFORM notify(c.user_id, 'reponse_message', jsonb_build_object(
        'actorId', v_moi, 'actorName', v_nom, 'canal', p_canal, 'messageId', v_id,
        'extrait', left(v_texte, 140)))
      FROM chat_messages c
      WHERE c.id = p_repond_a AND c.user_id <> v_moi
        AND NOT EXISTS (SELECT 1 FROM chat_mentions m WHERE m.message_id = v_id AND m.user_id = c.user_id);
    EXCEPTION WHEN others THEN
      RAISE WARNING 'ecrire_au_registre : notification de la réponse en échec (%)', SQLERRM;
    END;
  END IF;

  RETURN json_build_object('id', v_id);
END;
$function$;
