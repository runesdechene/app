-- WHY: Uriel (24/12) : un mot posé au feu part aussi au Registre (#TOUS), avec un style à part, et
--      « @Mentionner » y répond. Le feu le garde 24 h, le Registre le garde : les réponses ne pointent
--      jamais vers un vide. Une entrée par personne et par jour : un nouveau mot remplace celui du jour
--      tant que personne n'y a répondu (sinon la réponse lirait un autre texte).
--      Le message porte le mot dans `cite` (mig 629), avec cite.auteur = son propre auteur : c'est ce
--      qui le distingue d'une ancienne réponse au mot d'un autre. registre() le rend déjà tel quel.
--
-- SCHEMA CHECKED (2026-12-24, live) : chat_messages(id, channel, user_id, user_name, content,
-- created_at, modifie_le, retire_le, repond_a, photo, cite jsonb) ; mots_au_camp(auteur PK, texte,
-- voix, created_at) ; saluts(evenement 'message:<id>'). poser_mot, retirer_mot, modifier_message,
-- retirer_message : définitions live copiées entières.
-- Un mot retiré, d'un côté ou de l'autre, part des deux, sans rien laisser dans `cite` (registre()
-- la rend même pour un message retiré).

CREATE OR REPLACE FUNCTION public.poser_mot(p_texte text DEFAULT NULL::text, p_voix text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_seau text := 'https://ukpapqssgsxirsgmcvof.supabase.co/storage/v1/object/public/place-images/';
  v_mot mots_au_camp;
  v_nom text;
  v_cite jsonb;
  v_message bigint;
BEGIN
  -- 667 : tout compte, comme le camp (658), plus les seuls Porteurs.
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
    SET texte = EXCLUDED.texte, voix = EXCLUDED.voix, created_at = now()
  RETURNING * INTO v_mot;

  -- 676 : le mot part aussi au Registre (#TOUS).
  SELECT user_public_name(u.id, u.display_name, u.first_name) INTO v_nom FROM users u WHERE u.id = v_moi;
  v_cite := jsonb_build_object('auteur', v_moi, 'nom', COALESCE(v_nom, 'Explorateur'),
                               'texte', v_mot.texte, 'voix', v_mot.voix, 'mot_le', v_mot.created_at);
  -- Le mot du jour, s'il est encore là et que personne n'y a répondu : on le remplace.
  SELECT c.id INTO v_message FROM chat_messages c
   WHERE c.user_id = v_moi AND c.cite->>'auteur' = v_moi AND c.retire_le IS NULL
     AND (c.created_at AT TIME ZONE 'Europe/Paris')::date = (now() AT TIME ZONE 'Europe/Paris')::date
     AND NOT EXISTS (SELECT 1 FROM chat_messages r WHERE r.repond_a = c.id)
   ORDER BY c.created_at DESC LIMIT 1;
  IF v_message IS NOT NULL THEN
    UPDATE chat_messages SET content = COALESCE(v_mot.texte, ''), cite = v_cite, created_at = now()
     WHERE id = v_message;
    -- Un nouveau mot repart de zéro, comme au feu (622).
    DELETE FROM saluts WHERE evenement = 'message:' || v_message;
  ELSE
    INSERT INTO chat_messages (channel, user_id, user_name, content, cite)
    VALUES ('general', v_moi, COALESCE(v_nom, 'Explorateur'), COALESCE(v_mot.texte, ''), v_cite);
  END IF;
END;
$function$;

-- Retirer son mot du feu le retire aussi du Registre ; celui d'un autre (l'équipe) aussi.
CREATE OR REPLACE FUNCTION public.retirer_mot(p_auteur text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_mot mots_au_camp;
BEGIN
  IF v_moi IS NULL OR (p_auteur IS NOT NULL AND p_auteur <> v_moi AND NOT _is_admin()) THEN
    RAISE EXCEPTION 'Non autorisé' USING ERRCODE = '42501';
  END IF;
  DELETE FROM mots_au_camp WHERE auteur = COALESCE(p_auteur, v_moi) RETURNING * INTO v_mot;
  -- 676 : son message au Registre, comme retirer_message (502).
  IF v_mot.auteur IS NOT NULL THEN
    DELETE FROM saluts WHERE evenement IN (
      SELECT 'message:' || c.id FROM chat_messages c
       WHERE c.user_id = v_mot.auteur AND c.cite->>'auteur' = v_mot.auteur AND c.retire_le IS NULL
         AND (c.cite->>'mot_le')::timestamptz = v_mot.created_at);
    UPDATE chat_messages SET content = NULL, cite = NULL, retire_le = now()
     WHERE user_id = v_mot.auteur AND cite->>'auteur' = v_mot.auteur AND retire_le IS NULL
       AND (cite->>'mot_le')::timestamptz = v_mot.created_at;
  END IF;
END;
$function$;

-- Un mot au Registre ne se modifie pas là : il se repose au feu.
CREATE OR REPLACE FUNCTION public.modifier_message(p_message bigint, p_texte text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_texte text := btrim(p_texte);
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Connexion requise' USING ERRCODE = '42501';
  END IF;
  IF v_texte IS NULL OR char_length(v_texte) NOT BETWEEN 1 AND 500 THEN
    PERFORM _refus('Message vide ou trop long', 'texte');
  END IF;
  UPDATE chat_messages SET content = v_texte, modifie_le = now()
   WHERE id = p_message AND user_id = (auth.uid())::text AND retire_le IS NULL
     AND created_at > now() - interval '15 minutes'
     AND (cite IS NULL OR cite->>'auteur' IS DISTINCT FROM user_id);
  IF NOT FOUND THEN
    PERFORM _refus('Ce message ne se modifie plus', 'delai');
  END IF;
END;
$function$;

-- Retirer le mot au Registre (son auteur, ou l'équipe) le retire aussi du feu ; la citation part
-- avec le texte.
CREATE OR REPLACE FUNCTION public.retirer_message(p_message bigint)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_cite jsonb;
  v_auteur text;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Connexion requise' USING ERRCODE = '42501';
  END IF;
  SELECT c.cite, c.user_id INTO v_cite, v_auteur FROM chat_messages c WHERE c.id = p_message;
  -- 644 : l'équipe retire aussi le message d'un autre.
  UPDATE chat_messages SET content = NULL, photo = NULL, cite = NULL, retire_le = now()
   WHERE id = p_message AND (user_id = (auth.uid())::text OR public._is_admin()) AND retire_le IS NULL;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  DELETE FROM saluts WHERE evenement = 'message:' || p_message;
  DELETE FROM chat_mentions WHERE message_id = p_message;
  -- 676 : c'était son mot du feu, encore là : il part aussi du feu.
  IF v_cite->>'auteur' = v_auteur THEN
    DELETE FROM mots_au_camp
     WHERE auteur = v_auteur AND created_at = (v_cite->>'mot_le')::timestamptz;
  END IF;
END;
$function$;
