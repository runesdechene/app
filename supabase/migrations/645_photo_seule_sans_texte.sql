-- WHY: Uriel, 17/12 : « le message refuse de partir si aucun texte avec l'image ». La mig 642 laisse
-- ecrire_au_registre accepter une photo seule (texte ''), mais la contrainte de la table exigeait
-- encore au moins un caractère : l'INSERT échouait. Un message vivant a désormais du texte OU une photo.
-- SCHEMA CHECKED (2026-12-17) :
--   chat_messages.content text, .photo text (mig 642), .retire_le timestamptz ;
--   chat_messages_content_check live : (retire_le IS NULL AND char_length(content) BETWEEN 1 AND 500)
--                                      OR (retire_le IS NOT NULL AND content IS NULL).
-- La nouvelle règle est plus large : toutes les lignes existantes la respectent.

ALTER TABLE public.chat_messages DROP CONSTRAINT chat_messages_content_check;
ALTER TABLE public.chat_messages ADD CONSTRAINT chat_messages_content_check CHECK (
  (retire_le IS NULL AND char_length(content) <= 500
     AND (char_length(content) >= 1 OR photo IS NOT NULL))
  OR (retire_le IS NOT NULL AND content IS NULL)
);
