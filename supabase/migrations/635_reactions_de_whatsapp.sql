-- WHY: Uriel, 17/12 : les réactions deviennent 👏😂😔😗😮😢🥺🙏🤩, dans cet ordre (sa sélection, à la
-- manière de WhatsApp). Les clés déjà données gardent leur sens au plus proche : amuse 😄→😂,
-- songeur 💭→😔, emu 🥹→🥺, emerveille 🤩 inchangé. intrigue, fier, en_colere, degoute ne sont plus
-- des réactions : aucune ligne ne les porte (vérifié en prod le 17/12 sur chopes, chopes_faits,
-- saluts, reactions_mots). Les récits gardent leurs huit ressentis : leur CHECK est à part.
-- SCHEMA CHECKED (2026-12-17, live) : _emoji_de copiée de pg_get_functiondef ; appelée par les CHECK
-- de chopes, chopes_faits, saluts, reactions_mots et par reagir_au_recit/fait/message/mot.
CREATE OR REPLACE FUNCTION public._emoji_de(p_emotion text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
  SELECT CASE p_emotion
    WHEN 'applaudir' THEN '👏'
    WHEN 'amuse' THEN '😂' WHEN 'songeur' THEN '😔' WHEN 'bisou' THEN '😗' WHEN 'surpris' THEN '😮'
    WHEN 'triste' THEN '😢' WHEN 'emu' THEN '🥺' WHEN 'merci' THEN '🙏' WHEN 'emerveille' THEN '🤩'
  END;
$function$;
