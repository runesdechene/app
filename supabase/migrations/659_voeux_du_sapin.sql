-- WHY: le sapin de Noël du Campement (thème « hiver », Uriel, 21/12) : chaque Explorateur y accroche
--      un vœu, visible de tous. Un vœu par personne et par Noël : on le réécrit ou on le décroche ;
--      l'équipe peut en décrocher un. Les vœux d'un Noël restent en base, le sapin ne montre que l'année.
-- SCHEMA CHECKED (21/12/2026, mig 652 du même jour) : users.id (text), display_name, first_name,
--   avatar_url, supprime_le ; user_public_name(id, display_name, first_name) ; _is_admin() ;
--   _aujourdhui() (mig 652).

CREATE TABLE voeux (
  id      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auteur  text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  annee   int NOT NULL DEFAULT extract(year FROM _aujourdhui()),
  texte   text NOT NULL CHECK (char_length(texte) BETWEEN 1 AND 140),
  cree_le timestamptz NOT NULL DEFAULT now(),
  UNIQUE (auteur, annee)
);

ALTER TABLE voeux ENABLE ROW LEVEL SECURITY; -- aucune policy : tout passe par les RPC ci-dessous

-- Le sapin de l'année : le mien d'abord, puis les autres du plus récent.
CREATE OR REPLACE FUNCTION voeux_du_sapin() RETURNS json
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  IF v_moi IS NULL THEN
    RAISE EXCEPTION 'connexion' USING ERRCODE = '42501';
  END IF;
  RETURN (SELECT COALESCE(json_agg(json_build_object(
            'id', v.id, 'texte', v.texte, 'mien', v.auteur = v_moi,
            'auteur', json_build_object('id', u.id,
                       'nom', user_public_name(u.id, u.display_name, u.first_name), 'avatar', u.avatar_url))
          ORDER BY v.auteur = v_moi DESC, v.cree_le DESC), '[]')
          FROM voeux v JOIN users u ON u.id = v.auteur AND u.supprime_le IS NULL
          WHERE v.annee = extract(year FROM _aujourdhui()));
END;
$$;

-- Accrocher mon vœu de l'année, ou le réécrire.
CREATE OR REPLACE FUNCTION accrocher_voeu(p_texte text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_moi text := (auth.uid())::text;
  v_texte text := NULLIF(btrim(p_texte), '');
  v_id uuid;
BEGIN
  IF v_moi IS NULL THEN
    RAISE EXCEPTION 'connexion' USING ERRCODE = '42501';
  END IF;
  IF v_texte IS NULL OR char_length(v_texte) > 140 THEN
    RAISE EXCEPTION 'texte' USING ERRCODE = '22023';
  END IF;
  INSERT INTO voeux (auteur, texte) VALUES (v_moi, v_texte)
  ON CONFLICT (auteur, annee) DO UPDATE SET texte = EXCLUDED.texte, cree_le = now()
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

-- Décrocher un vœu : le sien, ou n'importe lequel pour l'équipe.
CREATE OR REPLACE FUNCTION decrocher_voeu(p_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  DELETE FROM voeux WHERE id = p_id AND (auteur = (auth.uid())::text OR _is_admin());
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION voeux_du_sapin(), accrocher_voeu(text), decrocher_voeu(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION voeux_du_sapin(), accrocher_voeu(text), decrocher_voeu(uuid) TO authenticated;
