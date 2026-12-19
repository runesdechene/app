-- Migration 646 : l'équipe signe un sondage « Runes de Chêne », un Porteur ne le peut pas.
-- Transaction annulée : rien n'est conservé, le bilan se lit dans l'erreur finale.
BEGIN;
DO $$
DECLARE
  v_admin text := (SELECT id FROM users WHERE role = 'admin' AND _essai_du_camp(id) LIMIT 1);
  v_porteur text := (SELECT id FROM users WHERE role IS DISTINCT FROM 'admin' AND _au_camp(id) LIMIT 1);
  v_id uuid;
  v_lu json;
  v_refuse boolean := false;
  v_membre boolean;
BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_porteur)::text, true);
  BEGIN
    PERFORM partager_recit('Essai', 'Texte', p_question => 'Q ?', p_choix => ARRAY['A', 'B'], p_officiel => true);
  EXCEPTION WHEN insufficient_privilege THEN v_refuse := SQLERRM = 'officiel';
  END;
  -- Sans p_officiel, comme les versions de l'appli d'avant 646.
  v_id := partager_recit('Essai', 'Texte', p_question => 'Q ?', p_choix => ARRAY['A', 'B']);
  SELECT NOT officiel INTO v_membre FROM sondages WHERE recit = v_id;

  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_admin)::text, true);
  v_id := partager_recit('Essai', 'Texte', p_question => 'Q ?', p_choix => ARRAY['A', 'B'], p_officiel => true);
  SELECT r -> 'sondage' INTO v_lu FROM json_array_elements(campement() -> 'recits') r WHERE r ->> 'id' = v_id::text;

  RAISE EXCEPTION 'BILAN porteur refusé=% | sondage de membre=% | officiel lu=%', v_refuse, v_membre, v_lu ->> 'officiel';
END $$;
ROLLBACK;
