-- WHY: Uriel (15/12) : une réaction se fait devant le camp, un murmure reste entre deux personnes.
-- La première réaction à un mot partait aussi en murmure (mig 622) : Tugdual a réagi en public, Uriel
-- a reçu le même émoji en murmure et l'a cru privé. Une réaction n'envoie plus de murmure ; répondre
-- en murmure reste `repondre_au_mot`. Définition copiée du live, seul le murmure part.

CREATE OR REPLACE FUNCTION public.reagir_au_mot(p_auteur text, p_emotion text DEFAULT NULL::text, p_note text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_mot mots_au_camp := _mot_a_viser(p_auteur);
  v_note text := NULLIF(btrim(p_note), '');
BEGIN
  IF p_emotion IS NULL THEN
    DELETE FROM reactions_mots WHERE auteur = p_auteur AND qui = v_moi;
    RETURN;
  END IF;
  IF _emoji_de(p_emotion) IS NULL OR char_length(v_note) > 80 THEN
    RAISE EXCEPTION 'Réaction invalide' USING ERRCODE = '22023';
  END IF;
  INSERT INTO reactions_mots (auteur, qui, mot_le, emotion, note)
  VALUES (p_auteur, v_moi, v_mot.created_at, p_emotion, v_note)
  ON CONFLICT (auteur, qui) DO UPDATE
    SET mot_le = EXCLUDED.mot_le, emotion = EXCLUDED.emotion, note = EXCLUDED.note, quand = now();
END;
$function$;
