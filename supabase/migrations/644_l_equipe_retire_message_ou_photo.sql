-- WHY: Uriel, 17/12 : « il faut qu'un admin puisse retirer un message ou une photo ». Avec les photos
-- (mig 642), le Registre a besoin d'une modération : l'équipe retire n'importe quel message, comme son
-- auteur ; et retirer_photo enlève la seule photo d'un message (auteur ou équipe), le texte reste.
-- SCHEMA CHECKED (2026-12-17) :
--   chat_messages (id, user_id, content, photo, retire_le) ; retirer_message(bigint) : définition live
--   (mig 643) copiée entière, seule la condition sur l'auteur s'élargit à `_is_admin()`.
--   public._is_admin() boolean — live, SECURITY DEFINER.

CREATE OR REPLACE FUNCTION public.retirer_message(p_message bigint)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Connexion requise' USING ERRCODE = '42501';
  END IF;
  -- 644 : l'équipe retire aussi le message d'un autre.
  UPDATE chat_messages SET content = NULL, photo = NULL, retire_le = now()
   WHERE id = p_message AND (user_id = (auth.uid())::text OR public._is_admin()) AND retire_le IS NULL;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  DELETE FROM saluts WHERE evenement = 'message:' || p_message;
  DELETE FROM chat_mentions WHERE message_id = p_message;
END;
$function$;

-- La photo seule s'en va ; un message qui n'avait qu'elle est retiré tout entier (il serait vide).
CREATE OR REPLACE FUNCTION public.retirer_photo(p_message bigint)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_texte text;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Connexion requise' USING ERRCODE = '42501';
  END IF;
  SELECT content INTO v_texte FROM chat_messages
   WHERE id = p_message AND photo IS NOT NULL AND retire_le IS NULL
     AND (user_id = (auth.uid())::text OR public._is_admin());
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  IF COALESCE(v_texte, '') = '' THEN
    PERFORM public.retirer_message(p_message);
  ELSE
    UPDATE chat_messages SET photo = NULL WHERE id = p_message;
  END IF;
END;
$function$;

REVOKE ALL ON FUNCTION public.retirer_photo(bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.retirer_photo(bigint) TO authenticated, service_role;
