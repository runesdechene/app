-- WHY: un message retiré gardait l'adresse de sa photo (mig 642) dans `chat_messages`. registre() la
-- cachait, mais la ligne se lit aussi en direct (temps réel) : retirer doit l'effacer, comme le texte.
-- Le fichier reste dans le stockage, sous un nom tiré au hasard, que plus rien ne donne.
-- SCHEMA CHECKED (2026-12-17) :
--   chat_messages.photo text (mig 642) ; retirer_message(bigint) : définition live copiée entière,
--   seul `photo = NULL` s'ajoute. Aucun message retiré n'a de photo à ce jour (compté en lecture).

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
  UPDATE chat_messages SET content = NULL, photo = NULL, retire_le = now()
   WHERE id = p_message AND user_id = (auth.uid())::text AND retire_le IS NULL;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  DELETE FROM saluts WHERE evenement = 'message:' || p_message;
  DELETE FROM chat_mentions WHERE message_id = p_message;
END;
$function$;
