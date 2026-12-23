-- WHY: le second paysage du camp est aux Porteurs (Uriel, 23/12/2026) : depuis l'ouverture du camp à
--      tous (mig 658), le tableau de quêtes se lisait et se posait sans Fragment, l'écran seul le
--      cachait. Lire le tableau, ses archives et poser une quête demandent désormais un Fragment
--      (_au_camp : admin ou Porteur), comme « J'en suis » et le carnet de quête (mig 661).
--      Retirer, bilan, souvenir ne touchent que sa propre quête : inchangés.
-- SCHEMA CHECKED (23/12) : définitions live = 652 (aucune migration ne les a reprises depuis) ;
--   _au_camp(text) défini en 616.


CREATE OR REPLACE FUNCTION tableau_des_quetes() RETURNS json
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  IF NOT _au_camp(v_moi) THEN
    RAISE EXCEPTION 'porteur' USING ERRCODE = '42501';
  END IF;
  RETURN json_build_object(
    'quetes', (SELECT COALESCE(json_agg(_quete_json(q, v_moi) ORDER BY q.marque DESC, q.cree_le DESC), '[]')
               FROM quetes q JOIN users u ON u.id = q.auteur AND u.supprime_le IS NULL
               WHERE q.fin >= _aujourdhui()),
    'bilan', (SELECT _quete_json(q, v_moi) FROM quetes q
              WHERE q.auteur = v_moi AND q.issue IS NULL AND q.fin < _aujourdhui()
              ORDER BY q.fin LIMIT 1));
END;
$$;

CREATE OR REPLACE FUNCTION archives_des_quetes() RETURNS json
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  IF NOT _au_camp(v_moi) THEN
    RAISE EXCEPTION 'porteur' USING ERRCODE = '42501';
  END IF;
  RETURN (SELECT COALESCE(json_agg(_quete_json(q, v_moi) ORDER BY q.fin DESC, q.cree_le DESC), '[]')
          FROM (SELECT q.* FROM quetes q JOIN users u ON u.id = q.auteur AND u.supprime_le IS NULL
                WHERE q.fin < _aujourdhui() ORDER BY q.fin DESC LIMIT 60) q);
END;
$$;

CREATE OR REPLACE FUNCTION poser_quete(
  p_titre text, p_id uuid DEFAULT NULL, p_description text DEFAULT NULL, p_photo text DEFAULT NULL,
  p_quand text DEFAULT NULL, p_debut date DEFAULT NULL, p_fin date DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_moi text := (auth.uid())::text;
  v_titre text := NULLIF(btrim(p_titre), '');
  v_description text := NULLIF(btrim(p_description), '');
  v_fin_saisie date := CASE WHEN p_quand = 'periode' THEN COALESCE(p_fin, p_debut) END;
  v_fin date;
  v_id uuid;
BEGIN
  IF NOT _au_camp(v_moi) THEN
    RAISE EXCEPTION 'porteur' USING ERRCODE = '42501';
  END IF;
  IF v_titre IS NULL OR char_length(v_titre) > 32 OR char_length(v_description) > 280 THEN
    RAISE EXCEPTION 'titre' USING ERRCODE = '22023';
  END IF;
  IF (p_quand IS NULL) <> (p_debut IS NULL) OR p_debut < _aujourdhui() OR v_fin_saisie < p_debut THEN
    RAISE EXCEPTION 'date' USING ERRCODE = '22023';
  END IF;
  IF p_photo IS NOT NULL AND NOT _mon_fichier(p_photo, v_moi) THEN
    RAISE EXCEPTION 'fichier' USING ERRCODE = '22023';
  END IF;
  v_fin := COALESCE(v_fin_saisie, p_debut, _aujourdhui() + interval '1 month');

  IF p_id IS NULL THEN
    INSERT INTO quetes (auteur, marque, titre, description, photo, quand, debut, fin_saisie, fin)
    VALUES (v_moi, _is_admin(), v_titre, v_description, p_photo, p_quand, p_debut, v_fin_saisie, v_fin)
    RETURNING id INTO v_id;
  ELSE
    UPDATE quetes SET titre = v_titre, description = v_description, photo = p_photo, quand = p_quand,
                      debut = p_debut, fin_saisie = v_fin_saisie, fin = v_fin, modifie_le = now()
    WHERE id = p_id AND auteur = v_moi AND issue IS NULL
    RETURNING id INTO v_id;
    IF v_id IS NULL THEN
      RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
    END IF;
  END IF;
  RETURN v_id;
EXCEPTION WHEN unique_violation THEN
  RAISE EXCEPTION 'une quête à la fois' USING ERRCODE = '23505';
END;
$$;
