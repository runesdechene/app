-- WHY: envoyer une photo dans un message du Registre (Uriel, 17/12 : « je veux tout » ce qui manque
-- à une vraie messagerie). La photo part, comme celles des récits, dans mon dossier de
-- `place-images` (grande 1920 px + _thumb.webp, réduites à l'envoi) ; le message en garde l'adresse.
-- Une photo suffit, sans texte. Retiré, le message ne la montre plus.
-- ecrire_au_registre prend p_photo (DEFAULT NULL) : l'ancienne signature est retirée, sinon deux
-- fonctions répondraient au même appel ; les appareils pas encore à jour l'appellent avec quatre
-- arguments nommés, que la nouvelle accepte.
-- SCHEMA CHECKED (2026-12-17) :
--   chat_messages (id, channel, user_id, user_name, faction_id, faction_color, content, created_at,
--   faction_pattern, modifie_le, retire_le, cite, repond_a) — information_schema ; pas de `photo`.
--   ecrire_au_registre(text, text, text[], bigint) et registre(text[], integer) : définitions live
--   copiées entières, seuls les passages « 642 » changent. Droits live d'ecrire_au_registre :
--   authenticated, service_role.
--   storage.objects (bucket_id, name) ; vérification reprise de la mig 614.

ALTER TABLE public.chat_messages ADD COLUMN IF NOT EXISTS photo text;

DROP FUNCTION IF EXISTS public.ecrire_au_registre(text, text, text[], bigint);

CREATE OR REPLACE FUNCTION public.ecrire_au_registre(p_canal text, p_texte text, p_mentions text[] DEFAULT '{}'::text[], p_repond_a bigint DEFAULT NULL::bigint, p_photo text DEFAULT NULL::text)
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
  v_seau text := 'https://ukpapqssgsxirsgmcvof.supabase.co/storage/v1/object/public/place-images/';
  v_dossier text := v_seau || 'places/' || (auth.uid())::text || '/';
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
  -- 642 : une photo suffit, sans texte.
  v_texte := COALESCE(v_texte, '');
  IF (char_length(v_texte) = 0 AND p_photo IS NULL) OR char_length(v_texte) > 500 THEN
    RAISE EXCEPTION 'Message vide ou trop long' USING ERRCODE = '22023';
  END IF;
  -- 636 : on répond à un message du même canal, encore là (le canal dit qui peut le lire).
  IF p_repond_a IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM chat_messages c WHERE c.id = p_repond_a AND c.channel = p_canal AND c.retire_le IS NULL
  ) THEN
    RAISE EXCEPTION 'Message introuvable' USING ERRCODE = '22023';
  END IF;
  -- 642 : la photo est dans mon dossier, sous un nom sans détour, et bien présente dans le stockage
  -- (comme les récits, mig 614).
  IF p_photo IS NOT NULL AND (
       left(p_photo, length(v_dossier)) <> v_dossier
    OR substr(p_photo, length(v_dossier) + 1) !~ '^[A-Za-z0-9-]+\.webp$'
    OR NOT EXISTS (SELECT 1 FROM storage.objects o
                   WHERE o.bucket_id = 'place-images' AND o.name = substr(p_photo, length(v_seau) + 1))) THEN
    RAISE EXCEPTION 'Photo refusée' USING ERRCODE = '22023';
  END IF;
  SELECT user_public_name(u.id, u.display_name, u.first_name) INTO v_nom FROM users u WHERE u.id = v_moi;
  INSERT INTO chat_messages (channel, user_id, user_name, content, repond_a, photo)
  VALUES (p_canal, v_moi, COALESCE(v_nom, 'Explorateur'), v_texte, p_repond_a, p_photo)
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
        AND NOT EXISTS (SELECT 1 FROM chat_mentions m WHERE m.message_id = v_id AND m.user_id = c.user_id)
        -- 638 : seulement s'il lit encore ce canal (parti du camp ou de sa Compagnie, l'extrait ne
        -- lui parvient pas), comme pour les mentions.
        AND (p_canal IN ('general', 'bugs')
             OR (p_canal = 'campement' AND public._au_canal_du_camp(c.user_id))
             OR public._role_compagnie(p_canal, c.user_id) IS NOT NULL);
    EXCEPTION WHEN others THEN
      RAISE WARNING 'ecrire_au_registre : notification de la réponse en échec (%)', SQLERRM;
    END;
  END IF;

  RETURN json_build_object('id', v_id);
END;
$function$;

REVOKE ALL ON FUNCTION public.ecrire_au_registre(text, text, text[], bigint, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ecrire_au_registre(text, text, text[], bigint, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.registre(p_canaux text[] DEFAULT ARRAY['general'::text, 'bugs'::text], p_limite integer DEFAULT 80)
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT COALESCE(json_agg(json_build_object(
      'id', m.id,
      'canal', m.channel,
      -- 422 : le nom et la couleur d'un canal de Compagnie.
      'canalNom', (SELECT f.title FROM factions f WHERE f.id = m.channel),
      'canalCouleur', (SELECT f.color FROM factions f WHERE f.id = m.channel),
      'texte', m.content,
      -- 642 : la photo envoyée avec le message ; retiré, elle part avec lui.
      'photo', CASE WHEN m.retire_le IS NULL THEN m.photo END,
      'quand', m.created_at,
      -- 502 : modifié (dans ses 15 minutes), ou retiré (le texte est alors NULL).
      'modifie', m.modifie_le IS NOT NULL,
      'retire', m.retire_le IS NOT NULL,
      'auteur', json_build_object('id', u.id, 'nom', user_public_name(u.id, u.display_name, u.first_name), 'avatar', u.avatar_url),
      'moi', m.user_id = (auth.uid())::text,
      'mentions', COALESCE((
        SELECT json_agg(json_build_object('id', v.id, 'nom', user_public_name(v.id, v.display_name, v.first_name)))
        FROM chat_mentions cm JOIN users v ON v.id = cm.user_id
        WHERE cm.message_id = m.id), '[]'::json),
      'mentionneMoi', EXISTS (SELECT 1 FROM chat_mentions cm WHERE cm.message_id = m.id AND cm.user_id = (auth.uid())::text),
      -- 630 : qui a réagi au message et son émotion (une par personne, du premier au dernier) ;
      -- combien de chaque émotion, et la mienne.
      'reactions', COALESCE((
        SELECT json_agg(json_build_object('id', v.id, 'nom', user_public_name(v.id, v.display_name, v.first_name), 'avatar', v.avatar_url,
                                          'emotion', s.emotion)
                        ORDER BY s.created_at)
        FROM saluts s JOIN users v ON v.id = s.user_id
        WHERE s.evenement = 'message:' || m.id), '[]'::json),
      'emotions', _compte_emotions(ARRAY(SELECT s.emotion FROM saluts s WHERE s.evenement = 'message:' || m.id)),
      'mienne', (SELECT s.emotion FROM saluts s WHERE s.evenement = 'message:' || m.id AND s.user_id = (auth.uid())::text),
      -- 629 : le mot du coin du feu auquel il répond. 632 : et l'émotion que son auteur y a mise,
      -- lue à chaque fois : changée ou ajoutée après coup, elle suit.
      'cite', m.cite || jsonb_build_object('emotion', (
        SELECT r.emotion FROM reactions_mots r
        WHERE r.auteur = m.cite->>'auteur' AND r.qui = m.user_id
          AND r.mot_le = (m.cite->>'mot_le')::timestamptz)),
      -- 636 : le message auquel il répond, lu à chaque fois : modifié, il suit ; retiré, plus de texte.
      'repond', (
        SELECT json_build_object('id', r.id, 'nom', user_public_name(v.id, v.display_name, v.first_name),
                                 'texte', CASE WHEN r.retire_le IS NULL THEN r.content END)
        FROM chat_messages r JOIN users v ON v.id = r.user_id
        WHERE r.id = m.repond_a))
    ORDER BY m.created_at, m.id), '[]'::json)
  FROM (
    SELECT * FROM chat_messages c
    WHERE c.channel = ANY (p_canaux)
      -- 422 : les canaux de mes Compagnies aussi.
      -- 620 : le canal du Campement, pour ceux du camp.
      AND (c.channel IN ('general', 'bugs')
           OR (c.channel = 'campement' AND public._au_canal_du_camp((auth.uid())::text))
           OR c.channel = ANY (COALESCE((SELECT array_agg(m.faction_id::text) FROM faction_members m JOIN factions f ON f.id = m.faction_id WHERE m.user_id = (auth.uid())::text AND NOT f.retired), '{}')))
    ORDER BY c.created_at DESC, c.id DESC
    LIMIT least(greatest(p_limite, 1), 200)
  ) m
  JOIN users u ON u.id = m.user_id
  WHERE auth.uid() IS NOT NULL;
$function$;
