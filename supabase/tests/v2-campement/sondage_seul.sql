-- Migration 647 : un sondage seul se lance, se lit et se vote sans compter parmi les récits.
-- Transaction annulée : rien n'est conservé, le bilan se lit dans l'erreur finale.
BEGIN;
DO $$
DECLARE
  v_admin text := (SELECT id FROM users WHERE role = 'admin' AND _essai_du_camp(id) LIMIT 1);
  v_id uuid;
  v_lu json;
  v_avant int;
  v_apres int;
  v_vide boolean := false;
  v_voix json;
BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_admin)::text, true);
  v_avant := le_camp() -> 'chiffres' ->> 'recits';
  BEGIN
    PERFORM partager_recit('', 'Texte');
  EXCEPTION WHEN invalid_parameter_value THEN v_vide := SQLERRM = 'titre';
  END;
  v_id := partager_recit('', '', p_question => 'Q ?', p_choix => ARRAY['A', 'B']);
  v_voix := voter(v_id, 2);
  SELECT r INTO v_lu FROM json_array_elements(campement() -> 'recits') r WHERE r ->> 'id' = v_id::text;
  v_apres := le_camp() -> 'chiffres' ->> 'recits';
  -- Un récit vidéo, sans texte ni photo, passe la règle de la table.
  INSERT INTO recits (auteur, titre, video) VALUES (v_admin, 'Vidéo', 'x');

  RAISE EXCEPTION 'BILAN vide refusé=% | seul=% titre=% | voix=% | récits %→%',
    v_vide, v_lu ->> 'seul', v_lu ->> 'titre', v_voix, v_avant, v_apres;
END $$;
ROLLBACK;
